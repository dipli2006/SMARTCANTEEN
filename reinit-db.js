const sqlite3 = require("sqlite3").verbose();
const path = require("path");
const fs = require("fs");

const dbPath = path.join(__dirname, "canteen.db");

// Delete existing database
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log("✅ Old database deleted");
}

// Create new database
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  console.log("📂 Initializing database...");

  // Create users table
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    rollno TEXT
  )`);

  // Create menu_items table with category and image
  db.run(`CREATE TABLE IF NOT EXISTS menu_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price REAL NOT NULL,
    description TEXT,
    category TEXT,
    image_url TEXT
  )`);
  
  // Create orders table
  db.run(`CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    status TEXT DEFAULT 'Pending',
    latitude REAL,
    longitude REAL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id)
  )`);

  // Create order_items table
  db.run(`CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER,
    item_id INTEGER,
    quantity INTEGER,
    FOREIGN KEY(order_id) REFERENCES orders(id),
    FOREIGN KEY(item_id) REFERENCES menu_items(id)
  )`, () => {
    console.log("✅ All tables created!");
    insertMenuItems();
  });
});

function insertMenuItems() {
  db.serialize(() => {
    const stmt = db.prepare("INSERT INTO menu_items (name, price, description, category, image_url) VALUES (?, ?, ?, ?, ?)");
    
    // Vegetarian items
    stmt.run("Veg Sandwich", 40, "Fresh veggies with butter and chutney", "veg", "https://images.unsplash.com/photo-1553909489-cd47e81f1367?w=400&h=300&fit=crop");
    stmt.run("Paneer Roll", 60, "Paneer tikka wrapped in roti", "veg", "https://images.unsplash.com/photo-1609501676725-7186f017a4b6?w=400&h=300&fit=crop");
    stmt.run("Masala Dosa", 70, "Crispy dosa stuffed with potato masala", "veg", "https://images.unsplash.com/photo-1630384478599-f61efc54a635?w=400&h=300&fit=crop");
    stmt.run("Aloo Paratha", 50, "Stuffed Indian flatbread with potato", "veg", "https://images.unsplash.com/photo-1598106173131-db43e12c5d30?w=400&h=300&fit=crop");
    
    // Non-vegetarian items
    stmt.run("Chicken Biryani", 120, "Fragrant rice with tender chicken pieces", "non-veg", "https://images.unsplash.com/photo-1565557623814-dea6bead2b12?w=400&h=300&fit=crop");
    stmt.run("Chicken Curry with Rice", 100, "Spiced chicken in curry sauce", "non-veg", "https://images.unsplash.com/photo-1585937421456-7c1f4d1bad12?w=400&h=300&fit=crop");
    stmt.run("Egg Fried Rice", 80, "Fried rice with eggs and vegetables", "non-veg", "https://images.unsplash.com/photo-1631768215470-7146bc62d4c6?w=400&h=300&fit=crop");
    
    // Snacks
    stmt.run("Samosa", 20, "Crispy fried samosa with chutney", "snacks", "https://images.unsplash.com/photo-1601050915317-be2155fbdb16?w=400&h=300&fit=crop");
    stmt.run("Pakora", 30, "Crispy fried vegetable fritters", "snacks", "https://images.unsplash.com/photo-1631707611975-a5fb6a604ff2?w=400&h=300&fit=crop");
    stmt.run("Chips", 15, "Crispy potato chips", "snacks", "https://images.unsplash.com/photo-1599599810694-a5d4b36d0b7d?w=400&h=300&fit=crop");
    
    // Beverages
    stmt.run("Cold Coffee", 50, "Chilled coffee with cream", "beverages", "https://images.unsplash.com/photo-1517668808822-9ebb02ae2a0e?w=400&h=300&fit=crop");
    stmt.run("Mango Lassi", 40, "Yogurt-based mango smoothie", "beverages", "https://images.unsplash.com/photo-1590432102899-c70a89f59c72?w=400&h=300&fit=crop");
    stmt.run("Tea", 20, "Freshly brewed hot tea", "beverages", "https://images.unsplash.com/photo-1597318351062-76d440642117?w=400&h=300&fit=crop");
    stmt.run("Fresh Juice", 45, "Freshly squeezed fruit juice", "beverages", "https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=400&h=300&fit=crop");
    
    stmt.finalize(() => {
      console.log("✅ Sample menu inserted with categories!");
      db.close(() => {
        console.log("✅ Database reinitialized successfully!");
      });
    });
  });
}
