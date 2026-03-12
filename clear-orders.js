const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'canteen.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('DB Error:', err);
    process.exit(1);
  }
});

db.run('DELETE FROM orders', (err) => {
  if (err) {
    console.error('Error deleting orders:', err);
  } else {
    console.log('✅ All orders cleared from database!');
  }
  db.close();
});
