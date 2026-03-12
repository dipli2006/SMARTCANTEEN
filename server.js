const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// Connect to DB
const dbPath = path.join(__dirname, "canteen.db");
const db = new sqlite3.Database(dbPath, err => {
  if (err) return console.error("DB Error:", err.message);
  console.log("✅ Connected to SQLite");
});

// Create tables (if not already)
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    email TEXT,
    password TEXT,
    rollno TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    price REAL,
    description TEXT,
    category TEXT,
    image_url TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    status TEXT DEFAULT 'Pending',
    latitude REAL,
    longitude REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (item_id) REFERENCES menu_items(id)
  )`);
});

// Import auth routes
const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes);

// Menu routes
app.get("/api/menu", (req, res) => {
  db.all("SELECT * FROM menu_items", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post("/api/menu", (req, res) => {
  console.log('🔔 POST /api/menu payload:', req.body);
  const { name, price, description, category, image_url } = req.body;
  const itemCategory = category && category.trim() ? category : 'snacks';
  db.run(
    `INSERT INTO menu_items (name, price, description, category, image_url) VALUES (?, ?, ?, ?, ?)`,
    [name, price, description || '', itemCategory, image_url || ''],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true, id: this.lastID, category: itemCategory });
    }
  );
});

// Update menu item
app.put("/api/menu/:id", (req, res) => {
  const { name, price, description, category, image_url } = req.body;
  const itemCategory = category && category.trim() ? category : 'snacks';
  db.run(
    "UPDATE menu_items SET name=?, price=?, description=?, category=?, image_url=? WHERE id= ?",
    [name, price, description || '', itemCategory, image_url || '', req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// Delete menu item
app.delete("/api/menu/:id", (req, res) => {
  db.run("DELETE FROM menu_items WHERE id=?", [req.params.id], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ deleted: this.changes });
  });
});

app.get("/api/orders", (req, res) => {
  db.all(
    `SELECT o.id, o.user_id, u.username, u.rollno, o.status, o.latitude, o.longitude, o.created_at
     FROM orders o
     JOIN users u ON o.user_id = u.id
     ORDER BY o.created_at DESC`,
    [],
    (err, orders) => {
      if (err) return res.status(500).json({ error: err.message });
      
      // For each order, fetch its items
      let processedCount = 0;
      const result = [];
      
      if (orders.length === 0) {
        return res.json([]);
      }
      
      orders.forEach(order => {
        db.all(
          `SELECT oi.quantity, m.name AS item_name FROM order_items oi
           JOIN menu_items m ON oi.item_id = m.id
           WHERE oi.order_id = ?`,
          [order.id],
          (err, items) => {
            order.items = items || [];
            result.push(order);
            processedCount++;
            
            if (processedCount === orders.length) {
              res.json(result);
            }
          }
        );
      });
    }
  );
});
// Order routes
app.post("/api/orders", (req, res) => {
  const { user_id, items, latitude, longitude } = req.body;
  
  if (!user_id || !items || items.length === 0) {
    return res.status(400).json({ error: "Missing fields" });
  }

  // Create ONE order for this batch
  db.run(
    "INSERT INTO orders (user_id, status, latitude, longitude, created_at) VALUES (?, ?, ?, ?, ?)",
    [user_id, 'Pending', latitude || null, longitude || null, new Date().toISOString()],
    function (err) {
      if (err) {
        console.error("Error creating order:", err);
        return res.status(500).json({ error: err.message });
      }

      const orderId = this.lastID;
      let processedCount = 0;
      let insertError = null;

      // Insert each item into order_items
      items.forEach(item => {
        db.run(
          "INSERT INTO order_items (order_id, item_id, quantity) VALUES (?, ?, ?)",
          [orderId, item.id, item.quantity],
          function (err) {
            if (err) {
              console.error("Error inserting order item:", err);
              insertError = err;
            }
            processedCount++;

            // Send response after all items processed
            if (processedCount === items.length) {
              if (insertError) {
                return res.status(500).json({ error: insertError.message });
              }
              res.json({ success: true, message: "Order placed", orderId: orderId });
            }
          }
        );
      });
    }
  );
});

app.get("/api/orders/:userId", (req, res) => {
  const userId = req.params.userId;
  db.all(
    `SELECT o.id as order_id, o.status, o.created_at
     FROM orders o
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC`,
    [userId],
    (err, orders) => {
      if (err) return res.status(500).json({ error: err.message });
      
      // For each order, fetch its items and calculate total
      let processedCount = 0;
      const result = [];
      
      if (orders.length === 0) {
        return res.json([]);
      }
      
      orders.forEach(order => {
        db.all(
          `SELECT oi.quantity, m.name, m.price FROM order_items oi
           JOIN menu_items m ON oi.item_id = m.id
           WHERE oi.order_id = ?`,
          [order.order_id],
          (err, items) => {
            if (err) {
              console.error("Error fetching order items:", err);
              items = [];
            }
            
            let total = 0;
            items.forEach(item => {
              item.subtotal = item.quantity * item.price;
              total += item.subtotal;
            });
            
            result.push({
              order_id: order.order_id,
              status: order.status,
              created_at: order.created_at,
              items: items,
              total: total
            });
            
            processedCount++;
            if (processedCount === orders.length) {
              res.json(result);
            }
          }
        );
      });
    }
  );
});

app.put("/api/orders/:id", (req, res) => {
  const { status } = req.body;
  const orderId = req.params.id;

  console.log("🔄 PUT /api/orders/:id");
  console.log("Order ID:", orderId);
  console.log("New Status:", status);

  db.run("UPDATE orders SET status = ? WHERE id = ?", [status, orderId], function (err) {
    if (err) {
      console.error("❌ DB Error:", err.message);
      return res.status(500).json({ success: false, error: err.message });
    }

    if (this.changes === 0) {
      console.warn("⚠️ No order found with that ID.");
      return res.status(404).json({ success: false, error: "Order not found." });
    }

    console.log("✅ Order updated successfully.");
    res.json({ success: true, updated: this.changes });
  });
});




app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));
