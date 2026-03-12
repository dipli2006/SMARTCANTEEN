const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('canteen.db');

console.log('\n📊 Checking Orders and Order Items:');

db.all('SELECT * FROM orders', [], (err, orders) => {
  if (err) {
    console.error('❌ Error fetching orders:', err.message);
  } else {
    console.log('\n📦 Orders Table:');
    console.log(orders);
  }

  db.all('SELECT * FROM order_items', [], (err2, items) => {
    if (err2) {
      console.error('❌ Error fetching order_items:', err2.message);
    } else {
      console.log('\n🛒 Order Items Table:');
      console.log(items);
    }

    db.all('SELECT * FROM users', [], (err3, users) => {
      if (err3) {
        console.error('❌ Error fetching users:', err3.message);
      } else {
        console.log('\n👥 Users Table:');
        console.log(users);
      }

      db.close();
    });
  });
});
