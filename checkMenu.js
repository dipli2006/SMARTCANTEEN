const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const dbPath = path.join(__dirname, "canteen.db");
console.log("📂 Using DB:", dbPath);

const db = new sqlite3.Database(dbPath);

db.all("SELECT * FROM menu_items", [], (err, rows) => {
  if (err) {
    console.error("❌ Error:", err.message);
  } else {
    console.log("✅ Menu Items:", rows);
  }
  db.close();
});