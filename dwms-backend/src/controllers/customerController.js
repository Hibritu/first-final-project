const pool = require("../config/db");

// Get customer profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get user info
    const [userRows] = await pool.query(
      "SELECT name, email FROM users WHERE user_id = ?",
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
      `SELECT k.kebele_id, k.name, k.fill_level_percent, k.last_collection_date, uk.phone
       FROM user_kebeles uk
       JOIN kebeles k ON uk.kebele_id = k.kebele_id
       WHERE uk.user_id = ?
       LIMIT 1`,
      [userId]
    );

    let kebeleInfo = null;
    if (kebeleRows.length) {
      kebeleInfo = {
        kebele_id: kebeleRows[0].kebele_id,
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

    const [userRows] = await pool.query(
      "SELECT user_id FROM users WHERE user_id = ? LIMIT 1",
      [userId]
    );

    if (!userRows.length) {
      return res.status(401).json({
        success: false,
        error: "Invalid token or user no longer exists. Please log in again.",
      });
    }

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

// Get customer's waste requests
// Get customer's waste requests
const getWasteRequests = async (req, res) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    // Validate user
    const [userRows] = await pool.query(
      "SELECT user_id FROM users WHERE user_id = ? LIMIT 1",
      [userId]
    );

    if (!userRows.length) {
      return res.status(401).json({
        success: false,
        error: "Invalid token or user no longer exists. Please log in again.",
      });
    }

    // Fetch requests
    let query = `SELECT 
          cr.request_id,
          cr.request_type,
          cr.message,
          cr.status,
          cr.created_at,
          k.name AS kebele_name
       FROM customer_requests cr
       LEFT JOIN kebeles k ON cr.kebele_id = k.kebele_id`;

    const params = [];
    if (role !== 'CITY_ADMIN') {
      query += " WHERE cr.user_id = ?";
      params.push(userId);
    }

    query += " ORDER BY cr.created_at DESC";

    const [requests] = await pool.query(query, params);

    return res.json({
      success: true,
      data: requests
    });

  } catch (err) {
    console.error("GET WASTE REQUESTS ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error",
    });
  }
};

// Edit customer profile (name and phone)
const editProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, phone } = req.body;

    // Validate user exists
    const [userRows] = await pool.query(
      "SELECT user_id FROM users WHERE user_id = ? LIMIT 1",
      [userId]
    );

    if (!userRows.length) {
      return res.status(401).json({
        success: false,
        error: "Invalid token or user no longer exists. Please log in again.",
      });
    }

    // Update name and phone in users table
    await pool.query(
      "UPDATE users SET name = ?, phone_number = ? WHERE user_id = ?",
      [name || null, phone || null, userId]
    );

    // If phone is provided, update it in user_kebeles as well
    if (phone) {
      await pool.query(
        "UPDATE user_kebeles SET phone = ? WHERE user_id = ?",
        [phone, userId]
      );
    }

    res.json({
      success: true,
      message: "Profile updated successfully.",
    });
  } catch (err) {
    console.error("EDIT PROFILE ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error",
    });
  }
};

module.exports = {
  getProfile,
  sendRequest,
  getWasteRequests,
  editProfile,
};
