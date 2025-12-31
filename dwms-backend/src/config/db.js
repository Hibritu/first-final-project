const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// run after connecting
const { createWasteRequestTable } = require("../models/wasteRequestModel");
pool.query(createWasteRequestTable);

module.exports = pool;
