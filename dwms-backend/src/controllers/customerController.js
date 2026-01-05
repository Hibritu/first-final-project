const pool = require("../config/db");

// Get customer profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user info
    const [userRows] = await pool.query(
      "SELECT name, email FROM users WHERE id = ?",
      [userId]
    );

    if (!userRows.length) {
      return res.status(404).json({ 
        success: false,
        error: "User not found" 
      });
    }

    const user = userRows[0];

    // Get user's kebele info
    const [kebeleRows] = await pool.query(
      `SELECT k.id, k.name, k.fill_level_percent, k.last_collection_date, uk.phone
       FROM user_kebeles uk
       JOIN kebeles k ON uk.kebele_id = k.id
       WHERE uk.user_id = ?
       LIMIT 1`,
      [userId]
    );

    let kebeleInfo = null;
    if (kebeleRows.length) {
      kebeleInfo = {
        kebele_id: kebeleRows[0].id,
        kebele_name: kebeleRows[0].name,
        kebele_fill_level_percent: kebeleRows[0].fill_level_percent || 0,
        last_collection_date: kebeleRows[0].last_collection_date || null,
        phone: kebeleRows[0].phone || null
      };
    }

    res.json({
      success: true,
      data: {
        full_name: user.name,
        phone: kebeleInfo?.phone || null,
        kebele_name: kebeleInfo?.kebele_name || null,
        last_collection_date: kebeleInfo?.last_collection_date || null,
        kebele_fill_level_percent: kebeleInfo?.kebele_fill_level_percent || 0
      }
    });
  } catch (err) {
    console.error("GET PROFILE ERROR:", err);
    res.status(500).json({ 
      success: false,
      error: err.message || "Internal server error" 
    });
  }
};

// Send customer request
const sendRequest = async (req, res) => {
  try {
    const userId = req.user.id;
    const { request_type, message } = req.body;

    if (!request_type) {
      return res.status(400).json({
        success: false,
        error: "Request type is required"
      });
    }

    // Get user's kebele if exists
    const [kebeleRows] = await pool.query(
      "SELECT kebele_id FROM user_kebeles WHERE user_id = ? LIMIT 1",
      [userId]
    );

    const kebeleId = kebeleRows.length ? kebeleRows[0].kebele_id : null;

    // Insert customer request
    const [result] = await pool.query(
      `INSERT INTO customer_requests (user_id, kebele_id, request_type, message, status)
       VALUES (?, ?, ?, ?, 'Pending')`,
      [userId, kebeleId, request_type, message || null]
    );

    res.status(201).json({
      success: true,
      message: "Request submitted successfully",
      data: {
        request_id: result.insertId
      }
    });
  } catch (err) {
    console.error("SEND REQUEST ERROR:", err);
    res.status(500).json({ 
      success: false,
      error: err.message || "Internal server error" 
    });
  }
};

module.exports = {
  getProfile,
  sendRequest,
};

