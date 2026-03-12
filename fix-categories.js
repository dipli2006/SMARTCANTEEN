const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "canteen.db");
const db = new sqlite3.Database(dbPath);

db.run(
  "UPDATE menu_items SET category = ? WHERE category IS NULL",
  ["snacks"],
  function (err) {
    if (err) {
      console.error("Error updating items:", err.message);
      db.close();
      return;
    }
    
    console.log(`✅ Updated ${this.changes} items with NULL category to 'snacks'`);
    
    // Show updated items
    db.all("SELECT id, name, category FROM menu_items WHERE name LIKE '%chicken%'", [], (err, rows) => {
      if (err) {
        console.error("Error:", err.message);
      } else {
        console.log("\n📋 Chicken items after update:");
        rows.forEach(row => {
          console.log(`  ID: ${row.id}, Name: ${row.name}, Category: ${row.category}`);
        });
      }
      db.close();
    });
  }
);
