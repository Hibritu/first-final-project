require("dotenv").config();
const mysql = require("mysql2/promise");

async function addApprovalColumn() {
  let connection;
  try {
    // Connect to database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log("🔄 Adding is_approved column to users table...");

    // Check if column already exists
    const [columns] = await connection.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'users' 
      AND COLUMN_NAME = 'is_approved'
    `);

    if (columns.length > 0) {
      console.log("✅ Column 'is_approved' already exists in users table.");
      return;
    }

    // Add the column
    await connection.query(`
      ALTER TABLE users 
      ADD COLUMN is_approved BOOLEAN DEFAULT NULL
    `);

    console.log("✅ Successfully added 'is_approved' column to users table.");
    console.log("📝 All existing Association leaders will have is_approved = NULL (pending approval).");
  } catch (err) {
    console.error("❌ Error adding is_approved column:", err);
    throw err;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run if called directly
if (require.main === module) {
  addApprovalColumn()
    .then(() => {
      console.log("\n✅ Migration complete!");
      process.exit(0);
    })
    .catch((err) => {
      console.error("\n❌ Migration failed:", err);
      process.exit(1);
    });
}

module.exports = addApprovalColumn;

