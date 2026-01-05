const pool = require("../config/db");

// Get association profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    // Check if user is approved
    const [userRows] = await pool.query(
      "SELECT id, is_approved FROM users WHERE id = ?",
      [userId]
    );

    if (!userRows.length) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    const user = userRows[0];

    // Check approval status
    if (!user.is_approved) {
      return res.status(403).json({
        success: false,
        error: "Your account is pending approval. Please wait for admin approval before accessing your profile.",
        pending_approval: true
      });
    }

    // Get association info
    const [assocRows] = await pool.query(
      `SELECT a.id, a.name, a.sub_city
       FROM associations a
       WHERE a.leader_id = ?
       LIMIT 1`,
      [userId]
    );

    if (!assocRows.length) {
      // Return empty profile if no association yet (but user is approved)
      return res.json({
        success: true,
        data: {
          association_name: null,
          assigned_kebeles: [],
          tasks_today: 0,
          message: "No association found. Please contact an administrator to create an association for your account."
        }
      });
    }

    const association = assocRows[0];

    // Get assigned kebeles
    const [kebeleRows] = await pool.query(
      `SELECT k.id, k.name, ak.status
       FROM association_kebeles ak
       JOIN kebeles k ON ak.kebele_id = k.id
       WHERE ak.association_id = ?`,
      [association.id]
    );

    const assignedKebeles = kebeleRows.map(k => ({
      kebele_id: k.id,
      kebele_name: k.name,
      current_status: k.status || "ASSIGNED"
    }));

    // Count tasks for today (requests pending in assigned kebeles)
    const [taskRows] = await pool.query(
      `SELECT COUNT(*) as count
       FROM customer_requests cr
       JOIN association_kebeles ak ON cr.kebele_id = ak.kebele_id
       WHERE ak.association_id = ?
       AND cr.status = 'Pending'
       AND DATE(cr.created_at) = CURDATE()`,
      [association.id]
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

    // Check if user is approved
    const [userRows] = await pool.query(
      "SELECT id, is_approved FROM users WHERE id = ?",
      [userId]
    );

    if (!userRows.length) {
      return res.status(404).json({
        success: false,
        error: "User not found"
      });
    }

    const user = userRows[0];

    // Check approval status
    if (!user.is_approved) {
      return res.status(403).json({
        success: false,
        error: "Your account is pending approval. Please wait for admin approval before sending notifications.",
        pending_approval: true
      });
    }

    // Get association id
    const [assocRows] = await pool.query(
      "SELECT id FROM associations WHERE leader_id = ? LIMIT 1",
      [userId]
    );

    if (!assocRows.length) {
      return res.status(404).json({
        success: false,
        error: "Association not found for this user. Please contact administrator."
      });
    }

    const associationId = assocRows[0].id;

    // Insert notification
    const [result] = await pool.query(
      `INSERT INTO notifications (association_id, title, message, target_audience, kebele_id)
       VALUES (?, ?, ?, ?, ?)`,
      [
        associationId,
        title,
        message,
        target_audience || "ALL",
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

