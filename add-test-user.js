const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const db = new sqlite3.Database('canteen.db');

const testUser = {
  username: 'student1',
  email: 'cse@kongu.edu',
  password: bcrypt.hashSync('password123', 10),
  rollno: 'B21001'
};

db.run(
  'INSERT OR IGNORE INTO users (username, email, password, rollno) VALUES (?, ?, ?, ?)',
  [testUser.username, testUser.email, testUser.password, testUser.rollno],
  function(err) {
    if (err) {
      console.error('Error inserting test user:', err.message);
    } else {
      console.log('✅ Test user inserted with ID:', this.lastID);
    }
    
    // Check all users
    db.all('SELECT id, username, rollno, email FROM users', [], (err, users) => {
      if (err) {
        console.error('Error fetching users:', err.message);
      } else {
        console.log('📋 All users:', users);
      }
      db.close();
    });
  }
);
