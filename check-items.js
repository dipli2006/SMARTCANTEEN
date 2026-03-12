const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('canteen.db');

db.all('SELECT COUNT(*) as count FROM menu_items', [], (err, result) => {
  if (err) {
    console.error('Error:', err.message);
  } else {
    console.log('Total items in database:', result[0].count);
  }

  db.all('SELECT id, name, category, price FROM menu_items ORDER BY category, id', [], (err, items) => {
    if (err) {
      console.error('Error:', err.message);
    } else {
      console.log('\n📋 All Menu Items:');
      console.table(items);
    }
    db.close();
  });
});
