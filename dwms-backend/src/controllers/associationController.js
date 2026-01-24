const pool = require("../config/db");

// Get association profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Validate user exists
    const [userRows] = await pool.query(
      "SELECT user_id FROM users WHERE user_id = ? LIMIT 1",
      [userId]
    );

    if (!userRows.length) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    // Get association info (new schema)
    const [assocRows] = await pool.query(
      `SELECT a.association_id, a.name
       FROM association_leaders al
       JOIN associations a ON al.association_id = a.association_id
       WHERE al.user_id = ?
       LIMIT 1`,
      [userId]
    );

    if (!assocRows.length) {
      return res.json({
        success: true,
        data: {
          association_name: null,
          assigned_kebeles: [],
          tasks_today: 0,
          message: "No association found for this account. Please contact an administrator."
        }
      });
    }

    const association = assocRows[0];

    // New schema does not have association_kebeles; keep empty for now
    const assignedKebeles = [];

    // Count tasks for today from collection_tasks
    const [taskRows] = await pool.query(
      `SELECT COUNT(*) as count
       FROM collection_tasks ct
       WHERE ct.association_id = ?
       AND DATE(ct.created_at) = CURDATE()
       AND ct.status IN ('PENDING','ASSIGNED','ACCEPTED','IN_PROGRESS')`,
      [association.association_id]
    );

    const tasksToday = taskRows[0]?.count || 0;

    res.json({
      success: true,
      data: {
        association_name: association.name,
        assigned_kebeles: assignedKebeles,
        tasks_today: tasksToday
      }
    });
  } catch (err) {
    console.error("GET ASSOCIATION PROFILE ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Send notification
const sendNotification = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, message, target_audience, kebele_id } = req.body;

    if (!title || !message) {
      return res.status(400).json({
        success: false,
        error: "Title and message are required"
      });
    }

    // Check if user exists and is an association leader
    const [userRows] = await pool.query(
      "SELECT user_id, role FROM users WHERE user_id = ?",
      [userId]
    );

    if (!userRows.length) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    const user = userRows[0];

    // Check if user is an association leader
    if (user.role !== 'ASSOCIATION_LEADER') {
      return res.status(403).json({
        success: false,
        error: "Only association leaders can send notifications"
      });
    }

    // Get association id for this leader
    const [assocRows] = await pool.query(
      "SELECT association_id FROM association_leaders WHERE user_id = ? LIMIT 1",
      [userId]
    );

    if (!assocRows.length) {
      return res.status(404).json({
        success: false,
        error: "Association not found for this user. Please contact administrator."
      });
    }

    const associationId = assocRows[0].association_id;

    // Insert notification
    const [result] = await pool.query(
      `INSERT INTO notifications (association_id, title, message, target_audience, kebele_id)
       VALUES (?, ?, ?, ?, ?)`,
      [
        associationId,
        title,
        message,
        target_audience || 'ALL',
        kebele_id || null
      ]
    );

    res.status(201).json({
      success: true,
      message: "Notification sent successfully",
      data: {
        notification_id: result.insertId
      }
    });
  } catch (err) {
    console.error("SEND NOTIFICATION ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

module.exports = {
  getProfile,
  sendNotification,
};

