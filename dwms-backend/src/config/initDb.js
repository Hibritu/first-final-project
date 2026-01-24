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

    // 1. Create cities table
    const createCitiesTable = `
      CREATE TABLE IF NOT EXISTS cities (
        city_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL
      ) ENGINE=InnoDB;
    `;
    await connection.query(createCitiesTable);
    console.log("Cities table ensured.");

    // 2. Create sub_cities table
    const createSubCitiesTable = `
      CREATE TABLE IF NOT EXISTS sub_cities (
        sub_city_id INT AUTO_INCREMENT PRIMARY KEY,
        city_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        FOREIGN KEY (city_id) REFERENCES cities(city_id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `;
    await connection.query(createSubCitiesTable);
    console.log("Sub cities table ensured.");

    // 3. Create municipality_rules table
    const createMunicipalityRulesTable = `
      CREATE TABLE IF NOT EXISTS municipality_rules (
        rule_id INT AUTO_INCREMENT PRIMARY KEY,
        kebele_type VARCHAR(50) NOT NULL UNIQUE,
        threshold_percent FLOAT NOT NULL,
        area_importance_weight FLOAT NOT NULL
      ) ENGINE=InnoDB;
    `;
    await connection.query(createMunicipalityRulesTable);
    console.log("Municipality rules table ensured.");

    // 4. Create kebeles table
    const createKebelesTable = `
      CREATE TABLE IF NOT EXISTS kebeles (
        kebele_id INT AUTO_INCREMENT PRIMARY KEY,
        sub_city_id INT NOT NULL,
        rule_id INT NOT NULL,  
        name VARCHAR(100) NOT NULL,
        population INT NOT NULL,
        waste_rate_per_person FLOAT NOT NULL,
        max_capacity_kg FLOAT NOT NULL,
        last_collection_date DATE,
        FOREIGN KEY (sub_city_id) REFERENCES sub_cities(sub_city_id) ON DELETE CASCADE,
        FOREIGN KEY (rule_id) REFERENCES municipality_rules(rule_id)
      ) ENGINE=InnoDB;
    `;
    await connection.query(createKebelesTable);
    console.log("Kebeles table ensured.");

    // 5. Create users table
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        user_id INT AUTO_INCREMENT PRIMARY KEY,
        role ENUM(
          'CITY_ADMIN',
          'SUB_CITY_ADMIN',
          'ASSOCIATION_LEADER',
          'CITIZEN'
        ) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        phone_number VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `;
    await connection.query(createUsersTable);
    console.log("Users table ensured.");

    // 6. Create city_admins table
    const createCityAdminsTable = `
      CREATE TABLE IF NOT EXISTS city_admins (
        city_admin_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(user_id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `;
    await connection.query(createCityAdminsTable);
    console.log("City admins table ensured.");

    // 7. Create subcity_admins table
    const createSubcityAdminsTable = `
      CREATE TABLE IF NOT EXISTS subcity_admins (
        subcity_admin_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        sub_city_id INT NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(user_id)
          ON DELETE CASCADE,
        FOREIGN KEY (sub_city_id) REFERENCES sub_cities(sub_city_id)
          ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `;
    await connection.query(createSubcityAdminsTable);
    console.log("Subcity admins table ensured.");

    // Create additional tables for the existing system
    // Create waste_requests table
    const { createWasteRequestTable } = require("../models/wasteRequestModel");
    await connection.query(createWasteRequestTable);
    console.log("Waste requests table ensured.");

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

