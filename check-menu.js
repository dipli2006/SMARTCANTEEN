const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "canteen.db");
const db = new sqlite3.Database(dbPath);

db.all("SELECT id, name, category FROM menu_items", [], (err, rows) => {
  if (err) {
    console.error("Error:", err.message);
    db.close();
    return;
  }
  
  console.log("\n📋 All Menu Items:");
  console.log("=".repeat(60));
  rows.forEach(row => {
    console.log(`ID: ${row.id}, Name: ${row.name}, Category: ${row.category || 'NULL'}`);
  });
  console.log("=".repeat(60));
  
  db.close();
});
