require("dotenv").config();
const mysql = require("mysql2/promise");

async function initDatabase() {
  let connection;
  try {
    // Connect without specifying database
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

    // Create database if it doesn't exist
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
    console.log(`Database '${process.env.DB_NAME}' ensured.`);

    // Switch to the database
    await connection.query(`USE ${process.env.DB_NAME}`);

    // Create users table
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(50) NOT NULL,
        otp_code INT,
        otp_expires DATETIME,
        is_verified BOOLEAN DEFAULT FALSE,
        is_approved BOOLEAN DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `;

    await connection.query(createUsersTable);
    
    // Add is_approved column if it doesn't exist (for existing databases)
    try {
      const [columns] = await connection.query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'users' 
        AND COLUMN_NAME = 'is_approved'
      `);
      
      if (columns.length === 0) {
        await connection.query(`
          ALTER TABLE users 
          ADD COLUMN is_approved BOOLEAN DEFAULT NULL
        `);
        console.log("is_approved column added to users table.");
      }
    } catch (err) {
      console.log("Note: Error checking/adding is_approved column:", err.message);
    }

    console.log("Users table ensured.");

    // Create waste_requests table
    const { createWasteRequestTable } = require("../models/wasteRequestModel");
    await connection.query(createWasteRequestTable);
    console.log("Waste requests table ensured.");

    // Create kebeles table
    const { createKebeleTable } = require("../models/kebeleModel");
    await connection.query(createKebeleTable);
    console.log("Kebeles table ensured.");

    // Create associations table
    const { createAssociationTable, createAssociationKebeleTable } = require("../models/associationModel");
    await connection.query(createAssociationTable);
    console.log("Associations table ensured.");
    await connection.query(createAssociationKebeleTable);
    console.log("Association kebeles table ensured.");

    // Create user_kebeles table
    const { createUserKebeleTable } = require("../models/userKebeleModel");
    await connection.query(createUserKebeleTable);
    console.log("User kebeles table ensured.");

    // Create customer_requests table
    const { createCustomerRequestTable } = require("../models/customerRequestModel");
    await connection.query(createCustomerRequestTable);
    console.log("Customer requests table ensured.");

    // Create notifications table
    const { createNotificationTable } = require("../models/notificationModel");
    await connection.query(createNotificationTable);
    console.log("Notifications table ensured.");

    // Create resource_requests table
    const { createResourceRequestTable } = require("../models/resourceRequestModel");
    await connection.query(createResourceRequestTable);
    console.log("Resource requests table ensured.");

    // Create policies table
    const { createPolicyTable } = require("../models/policyModel");
    await connection.query(createPolicyTable);
    console.log("Policies table ensured.");

    // Create sub_cities table
    const { createSubCityTable } = require("../models/subCityModel");
    await connection.query(createSubCityTable);
    console.log("Sub cities table ensured.");

    // Add weight_kg column to waste_requests if it doesn't exist
    try {
      const [columns] = await connection.query(`
        SELECT COLUMN_NAME 
        FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'waste_requests' 
        AND COLUMN_NAME = 'weight_kg'
      `);
      
      if (columns.length === 0) {
        await connection.query(`
          ALTER TABLE waste_requests 
          ADD COLUMN weight_kg DECIMAL(10, 2) DEFAULT NULL
        `);
        console.log("Weight column added to waste_requests.");
      } else {
        console.log("Weight column already exists in waste_requests.");
      }
    } catch (err) {
      console.log("Note: Error checking/adding weight_kg column:", err.message);
    }

    console.log("Database initialization completed successfully!");
  } catch (err) {
    console.error("Error initializing database:", err);
    throw err;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run if called directly
if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log("Database setup complete!");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Database setup failed:", err);
      process.exit(1);
    });
}

module.exports = initDatabase;

