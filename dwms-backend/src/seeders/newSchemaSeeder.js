require("dotenv").config();
const bcrypt = require("bcrypt");
const mysql = require("mysql2/promise");

async function seedNewSchema() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });

    console.log("Connected to database for seeding...");

    // 1. Seed cities
    await connection.query(`
      INSERT IGNORE INTO cities (city_id, name) VALUES
      (1, 'Addis Ababa'),
      (2, 'Dire Dawa'),
      (3, 'Mekelle')
    `);
    console.log("✅ Seeded cities");

    // 2. Seed sub_cities
    await connection.query(`
      INSERT IGNORE INTO sub_cities (sub_city_id, city_id, name) VALUES
      (1, 1, 'Kirkos'),
      (2, 1, 'Arada'),
      (3, 1, 'Bole'),
      (4, 2, 'Gurgura'),
      (5, 3, 'Hawelti')
    `);
    console.log("✅ Seeded sub_cities");




    // 7. Seed customer_requests (use EXISTING user_id = 4)
await connection.query(`
  INSERT IGNORE INTO customer_requests
  (request_id, user_id, kebele_id, request_type, message, status)
  VALUES
  (1, 4, 1, 'Overflow', 'Garbage bin is full in my area', 'Pending')
`);
console.log("✅ Seeded customer_requests");

    // 3. Seed municipality_rules
    await connection.query(`
      INSERT IGNORE INTO municipality_rules (rule_id, kebele_type, threshold_percent, area_importance_weight) VALUES
      (1, 'residential', 0.8, 1.0),
      (2, 'commercial', 0.6, 1.5),
      (3, 'industrial', 0.7, 2.0)
    `);
    console.log("✅ Seeded municipality_rules");

    // 4. Seed kebeles
    await connection.query(`
      INSERT IGNORE INTO kebeles (kebele_id, sub_city_id, rule_id, name, population, waste_rate_per_person, max_capacity_kg) VALUES
      (1, 1, 1, 'Kebele 01', 5000, 0.5, 2500),
      (2, 1, 1, 'Kebele 02', 4500, 0.5, 2250),
      (3, 2, 2, 'Kebele 03', 3000, 0.8, 2400),
      (4, 3, 1, 'Kebele 04', 6000, 0.5, 3000),
      (5, 3, 3, 'Kebele 05', 2000, 1.2, 2400)
    `);
    console.log("✅ Seeded kebeles");

    // 5. Create admin users
    const adminPassword = await bcrypt.hash("admin123", 10);
    
    // City Admin
    await connection.query(`
      INSERT IGNORE INTO users (user_id, role, email, password_hash, phone_number, is_verified) VALUES
      (1, 'CITY_ADMIN', 'cityadmin@dwms.com', ?, '+251911000001', TRUE)
    `, [adminPassword]);

    await connection.query(`
      INSERT IGNORE INTO city_admins (city_admin_id, user_id, first_name, last_name) VALUES
      (1, 1, 'Admin', 'User')
    `);

    // Sub-City Admin
    await connection.query(`
      INSERT IGNORE INTO users (user_id, role, email, password_hash, phone_number, is_verified) VALUES
      (2, 'SUB_CITY_ADMIN', 'subcityadmin@dwms.com', ?, '+251911000002', TRUE)
    `, [adminPassword]);

    await connection.query(`
      INSERT IGNORE INTO subcity_admins (subcity_admin_id, user_id, sub_city_id, first_name, last_name) VALUES
      (1, 2, 1, 'Sub-City', 'Admin')
    `);

    // Association Leader
    await connection.query(`
      INSERT IGNORE INTO users (user_id, role, email, password_hash, phone_number, is_verified) VALUES
      (3, 'ASSOCIATION_LEADER', 'association@dwms.com', ?, '+251911000003', TRUE),
      (6, 'ASSOCIATION_LEADER', 'getanehwende@gmail.om', ?, '+251911000006', TRUE),
      (7, 'ASSOCIATION_LEADER', 'direshibritu@gmail.com', ?, '+251911000007', TRUE),
      (8, 'ASSOCIATION_LEADER', 'diresshibritu@gmail.com', ?, '+251911000008', TRUE)
    `, [adminPassword, adminPassword, adminPassword, adminPassword]);

    // Citizen
    const citizenPassword = await bcrypt.hash("citizen123", 10);
    await connection.query(`
      INSERT IGNORE INTO users (user_id, role, email, password_hash, phone_number, is_verified) VALUES
      (4, 'CITIZEN', 'citizen@dwms.com', ?, '+251911000004', TRUE)
    `, [citizenPassword]);

    console.log("✅ Seeded admin users");

    // 6. Create associations
    await connection.query(`
      INSERT IGNORE INTO associations (association_id, name, phone_number, email, sub_city_id) VALUES
      (1, 'Clean City Association', '+251911000010', 'clean@association.com', 1),
      (2, 'Green Waste Management', '+251911000011', 'green@association.com', 2)
    `);
    console.log("✅ Seeded associations");

    // 7. Create association leaders
    await connection.query(`
      INSERT IGNORE INTO association_leaders (leader_id, user_id, association_id, first_name, last_name) VALUES
      (1, 3, 1, 'Association', 'Leader'),
      (2, 6, 2, 'Getaneh', 'Wende'),
      (3, 7, 1, 'Diress', 'Hibritu'),
      (4, 8, 2, 'Diress', 'Hibritu')
    `);
    console.log("✅ Seeded association leaders");

    await connection.query(`
      INSERT IGNORE INTO user_kebeles (user_id, kebele_id, phone)
      VALUES (4, 1, '+251911000004')
    `);
    console.log("✅ Seeded user_kebeles mapping for citizen");

    console.log("\n🎉 New schema seeding completed successfully!");
    console.log("\n📋 Login Credentials:");
    console.log("City Admin: cityadmin@dwms.com / admin123");
    console.log("Sub-City Admin: subcityadmin@dwms.com / admin123");
    console.log("Association Leader: association@dwms.com / admin123");
    console.log("Citizen: citizen@dwms.com / citizen123");

  } catch (err) {
    console.error("Seeding error:", err);
    throw err;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

// Run if called directly
if (require.main === module) {
  seedNewSchema()
    .then(() => {
      console.log("Seeding complete!");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seeding failed:", err);
      process.exit(1);
    });
}

module.exports = seedNewSchema;
