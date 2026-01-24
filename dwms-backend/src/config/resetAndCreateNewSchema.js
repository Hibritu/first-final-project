require("dotenv").config();
const mysql = require("mysql2/promise");

async function resetAndCreateNewSchema() {
  let connection;
  try {
    // Connect to MySQL (no database yet)
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
    });

    console.log("Connected to MySQL server...");

    // Drop & recreate database
    await connection.query(`DROP DATABASE IF EXISTS ${process.env.DB_NAME}`);
    console.log(`✅ Dropped existing database '${process.env.DB_NAME}'`);

    await connection.query(`CREATE DATABASE ${process.env.DB_NAME}`);
    console.log(`✅ Created new database '${process.env.DB_NAME}'`);

    await connection.query(`USE ${process.env.DB_NAME}`);

    /* ===================== 1. cities ===================== */
    await connection.query(`
      CREATE TABLE cities (
        city_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created cities table");

    /* ===================== 2. sub_cities ===================== */
    await connection.query(`
      CREATE TABLE sub_cities (
        sub_city_id INT AUTO_INCREMENT PRIMARY KEY,
        city_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        FOREIGN KEY (city_id) REFERENCES cities(city_id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created sub_cities table");

    /* ===================== 3. municipality_rules ===================== */
    await connection.query(`
      CREATE TABLE municipality_rules (
        rule_id INT AUTO_INCREMENT PRIMARY KEY,
        kebele_type VARCHAR(50) UNIQUE NOT NULL,
        threshold_percent FLOAT NOT NULL,
        area_importance_weight FLOAT NOT NULL
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created municipality_rules table");

    /* ===================== 4. kebeles ===================== */
    await connection.query(`
      CREATE TABLE kebeles (
        kebele_id INT AUTO_INCREMENT PRIMARY KEY,
        sub_city_id INT NOT NULL,
        rule_id INT NOT NULL,
        name VARCHAR(100) NOT NULL,
        population INT NOT NULL,
        waste_rate_per_person FLOAT NOT NULL,
        max_capacity_kg FLOAT NOT NULL,
        fill_level_percent FLOAT DEFAULT 0,
        last_collection_date DATE,
        FOREIGN KEY (sub_city_id) REFERENCES sub_cities(sub_city_id) ON DELETE CASCADE,
        FOREIGN KEY (rule_id) REFERENCES municipality_rules(rule_id)
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created kebeles table");

    /* ===================== 5. users ===================== */
    await connection.query(`
      CREATE TABLE users (
        user_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(150),
        email VARCHAR(150) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('CITIZEN','SUB_CITY_ADMIN','CITY_ADMIN','ASSOCIATION_LEADER','ADMIN') NOT NULL,
        phone_number VARCHAR(20),
        is_verified BOOLEAN DEFAULT FALSE,
        otp_code VARCHAR(6),
        otp_expires TIMESTAMP NULL,
        reset_token VARCHAR(255),
        reset_expires TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created users table");

    /* ===================== 6. city_admins ===================== */
    await connection.query(`
      CREATE TABLE city_admins (
        city_admin_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created city_admins table");

    /* ===================== 7. subcity_admins ===================== */
    await connection.query(`
      CREATE TABLE subcity_admins (
        subcity_admin_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        sub_city_id INT NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (sub_city_id) REFERENCES sub_cities(sub_city_id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created subcity_admins table");

    /* ===================== 8. associations ===================== */
    await connection.query(`
      CREATE TABLE associations (
        association_id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone_number VARCHAR(20),
        email VARCHAR(150),
        sub_city_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (sub_city_id) REFERENCES sub_cities(sub_city_id) ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created associations table");

    /* ===================== 9. association_leaders ===================== */
    await connection.query(`
      CREATE TABLE association_leaders (
        leader_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        association_id INT NOT NULL,
        first_name VARCHAR(100) NOT NULL,
        last_name VARCHAR(100) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (association_id) REFERENCES associations(association_id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created association_leaders table");

    /* ===================== 10. user_kebeles ===================== */
    await connection.query(`
      CREATE TABLE user_kebeles (
        user_kebele_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        kebele_id INT NOT NULL,
        phone VARCHAR(20),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uniq_user_kebele (user_id, kebele_id),
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (kebele_id) REFERENCES kebeles(kebele_id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created user_kebeles table");

    /* ===================== 11. collection_tasks ===================== */
    await connection.query(`
      CREATE TABLE collection_tasks (
        task_id INT AUTO_INCREMENT PRIMARY KEY,
        kebele_id INT NOT NULL,
        sub_city_id INT NOT NULL,
        association_id INT NOT NULL,
        priority_score FLOAT NOT NULL,
        status ENUM('PENDING','ASSIGNED','ACCEPTED','IN_PROGRESS','COMPLETED') DEFAULT 'PENDING',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (kebele_id) REFERENCES kebeles(kebele_id),
        FOREIGN KEY (sub_city_id) REFERENCES sub_cities(sub_city_id),
        FOREIGN KEY (association_id) REFERENCES associations(association_id)
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created collection_tasks table");

    /* ===================== 12. customer_requests ===================== */
    await connection.query(`
      CREATE TABLE customer_requests (
        request_id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        kebele_id INT,
        request_type VARCHAR(50) NOT NULL,
        message TEXT,
        status VARCHAR(30) DEFAULT 'Pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
        FOREIGN KEY (kebele_id) REFERENCES kebeles(kebele_id) ON DELETE SET NULL
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created customer_requests table");

    /* ===================== 13. notifications ===================== */
    await connection.query(`
      CREATE TABLE notifications (
        notification_id INT AUTO_INCREMENT PRIMARY KEY,
        association_id INT,
        title VARCHAR(200) NOT NULL,
        message TEXT NOT NULL,
        target_audience ENUM('ALL', 'CITIZENS', 'ASSOCIATION_LEADERS', 'SUB_CITIES') DEFAULT 'ALL',
        kebele_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (association_id) REFERENCES associations(association_id) ON DELETE CASCADE,
        FOREIGN KEY (kebele_id) REFERENCES kebeles(kebele_id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created notifications table");

    /* ===================== 14. resource_requests ===================== */
    await connection.query(`
      CREATE TABLE resource_requests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        sub_city_admin_id INT NOT NULL,
        sub_city VARCHAR(255) NOT NULL,
        request_type VARCHAR(100) NOT NULL,
        resource_category VARCHAR(100),
        description TEXT,
        quantity INT,
        priority VARCHAR(50) DEFAULT 'NORMAL',
        status VARCHAR(50) DEFAULT 'Pending',
        city_admin_response TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (sub_city_admin_id) REFERENCES users(user_id) ON DELETE CASCADE
      ) ENGINE=InnoDB;
    `);
    console.log("✅ Created resource_requests table");

    console.log("\n🎉 New database schema created successfully!");

  } catch (err) {
    console.error("Schema creation error:", err);
    throw err;
  } finally {
    if (connection) await connection.end();
  }
}

if (require.main === module) {
  resetAndCreateNewSchema()
    .then(() => {
      console.log("Schema reset complete!");
      process.exit(0);
    })
    .catch(() => process.exit(1));
}

module.exports = resetAndCreateNewSchema;
