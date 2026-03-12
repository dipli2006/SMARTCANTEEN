const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'canteen.db');
const db = new sqlite3.Database(dbPath);

console.log('📂 Running database migrations...\n');

db.serialize(() => {
  // Check if latitude column exists in orders table
  db.all(
    "PRAGMA table_info(orders)",
    [],
    (err, columns) => {
      if (err) {
        console.error('❌ Error checking table structure:', err.message);
        return;
      }

      const hasLatitude = columns.some(col => col.name === 'latitude');
      const hasLongitude = columns.some(col => col.name === 'longitude');

      if (!hasLatitude) {
        console.log('📍 Adding latitude column to orders table...');
        db.run(
          "ALTER TABLE orders ADD COLUMN latitude REAL",
          (err) => {
            if (err) {
              console.error('❌ Error adding latitude:', err.message);
            } else {
              console.log('✅ Latitude column added');
            }
          }
        );
      } else {
        console.log('✅ Latitude column already exists');
      }

      if (!hasLongitude) {
        console.log('📍 Adding longitude column to orders table...');
        db.run(
          "ALTER TABLE orders ADD COLUMN longitude REAL",
          (err) => {
            if (err) {
              console.error('❌ Error adding longitude:', err.message);
            } else {
              console.log('✅ Longitude column added');
            }
          }
        );
      } else {
        console.log('✅ Longitude column already exists');
      }

      // Check if rollno column exists in users table
      db.all(
        "PRAGMA table_info(users)",
        [],
        (err, userColumns) => {
          if (err) {
            console.error('❌ Error checking users table:', err.message);
            return;
          }

          const hasRollno = userColumns.some(col => col.name === 'rollno');

          if (!hasRollno) {
            console.log('🎓 Adding rollno column to users table...');
            db.run(
              "ALTER TABLE users ADD COLUMN rollno TEXT",
              (err) => {
                if (err) {
                  console.error('❌ Error adding rollno:', err.message);
                } else {
                  console.log('✅ Rollno column added');
                }
                checkImageUrlColumn();
              }
            );
          } else {
            console.log('✅ Rollno column already exists');
            checkImageUrlColumn();
          }
        }
      );
    }
  );

  // Check and add image_url column to menu_items
  function checkImageUrlColumn() {
    db.all(
      "PRAGMA table_info(menu_items)",
      [],
      (err, columns) => {
        if (err) {
          console.error('❌ Error checking menu_items table:', err.message);
          db.close();
          console.log('\n✅ Migration completed with errors!');
          return;
        }

        const hasImageUrl = columns.some(col => col.name === 'image_url');

        if (!hasImageUrl) {
          console.log('🖼️ Adding image_url column to menu_items table...');
          db.run(
            "ALTER TABLE menu_items ADD COLUMN image_url TEXT",
            (err) => {
              if (err) {
                console.error('❌ Error adding image_url:', err.message);
              } else {
                console.log('✅ Image_url column added');
              }
              db.close();
              console.log('\n✅ All migrations completed successfully!');
            }
          );
        } else {
          console.log('✅ Image_url column already exists');
          db.close();
          console.log('\n✅ All migrations completed successfully!');
        }
      }
    );
  }
});

db.on('error', (err) => {
  console.error('❌ Database error:', err.message);
});
