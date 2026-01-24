const pool = require("../config/db");

// Get pending Association leaders (new schema: leaders not linked in association_leaders yet)
const getPendingAssociationLeaders = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        u.user_id,
        u.name,
        u.email,
        u.role,
        u.is_verified,
        u.created_at,
        a.association_id as association_id,
        a.name as association_name
      FROM users u
      LEFT JOIN association_leaders al ON u.user_id = al.user_id
      LEFT JOIN associations a ON al.association_id = a.association_id
      WHERE u.role = 'ASSOCIATION_LEADER'
      AND al.user_id IS NULL
      ORDER BY u.created_at DESC`
    );

    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
  } catch (err) {
    console.error("GET PENDING ASSOCIATION LEADERS ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Approve Association leader and create association (new schema)
const approveAssociationLeader = async (req, res) => {
  try {
    const { leader_id, association_name, sub_city_id } = req.body;

    if (!leader_id) {
      return res.status(400).json({
        success: false,
        error: "leader_id is required"
      });
    }

    // Check if leader exists and has correct role
    const [leaderRows] = await pool.query(
      "SELECT user_id, name, email, role FROM users WHERE user_id = ?",
      [leader_id]
    );

    if (!leaderRows.length) {
      return res.status(404).json({
        success: false,
        error: "Association leader not found"
      });
    }

    const leader = leaderRows[0];

    if (leader.role !== "ASSOCIATION_LEADER") {
      return res.status(400).json({
        success: false,
        error: "User is not an Association leader"
      });
    }

    // Start transaction
    await pool.query("START TRANSACTION");

    try {
      // Check if leader already linked
      const [existingLink] = await pool.query(
        "SELECT association_id FROM association_leaders WHERE user_id = ? LIMIT 1",
        [leader_id]
      );

      if (existingLink.length) {
        await pool.query("COMMIT");
        return res.json({
          success: true,
          message: "Association leader already linked",
          data: {
            leader_id: leader_id,
            association_id: existingLink[0].association_id
          }
        });
      }

      if (!association_name) {
        await pool.query("ROLLBACK");
        return res.status(400).json({
          success: false,
          error: "association_name is required"
        });
      }

      const parsedSubCityId = Number.isFinite(Number.parseInt(sub_city_id, 10))
        ? Number.parseInt(sub_city_id, 10)
        : null;

      const [assocResult] = await pool.query(
        `INSERT INTO associations (name, sub_city_id)
         VALUES (?, ?)`,
        [association_name, parsedSubCityId]
      );

      const associationId = assocResult.insertId;

      const [firstNameRaw, ...lastNameParts] = String(leader.name || "").trim().split(" ");
      const firstName = firstNameRaw || "Leader";
      const lastName = lastNameParts.join(" ") || "";

      await pool.query(
        `INSERT INTO association_leaders (user_id, association_id, first_name, last_name)
         VALUES (?, ?, ?, ?)`,
        [leader_id, associationId, firstName, lastName]
      );

      await pool.query("COMMIT");

      res.json({
        success: true,
        message: "Association leader approved successfully",
        data: {
          leader_id: leader_id,
          association_id: associationId
        }
      });
    } catch (err) {
      await pool.query("ROLLBACK");
      throw err;
    }
  } catch (err) {
    console.error("APPROVE ASSOCIATION LEADER ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Reject/Unapprove Association leader (new schema: remove association_leaders link)
const rejectAssociationLeader = async (req, res) => {
  try {
    const { leader_id } = req.body;

    if (!leader_id) {
      return res.status(400).json({
        success: false,
        error: "leader_id is required"
      });
    }

    const [leaderRows] = await pool.query(
      "SELECT user_id, role FROM users WHERE user_id = ?",
      [leader_id]
    );

    if (!leaderRows.length) {
      return res.status(404).json({
        success: false,
        error: "Association leader not found"
      });
    }

    if (leaderRows[0].role !== "ASSOCIATION_LEADER") {
      return res.status(400).json({
        success: false,
        error: "User is not an Association leader"
      });
    }

    await pool.query("DELETE FROM association_leaders WHERE user_id = ?", [leader_id]);

    res.json({
      success: true,
      message: "Association leader approval revoked"
    });
  } catch (err) {
    console.error("REJECT ASSOCIATION LEADER ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Get all Association leaders (approved and pending in new schema)
const getAllAssociationLeaders = async (req, res) => {
  try {
    const { status } = req.query; // 'approved', 'pending', or undefined for all

    let query = `
      SELECT 
        u.user_id,
        u.name,
        u.email,
        u.role,
        u.is_verified,
        u.created_at,
        a.association_id as association_id,
        a.name as association_name
      FROM users u
      LEFT JOIN association_leaders al ON u.user_id = al.user_id
      LEFT JOIN associations a ON al.association_id = a.association_id
      WHERE u.role = 'ASSOCIATION_LEADER'
    `;

    const params = [];

    if (status === 'approved') {
      query += " AND al.user_id IS NOT NULL";
    } else if (status === 'pending') {
      query += " AND al.user_id IS NULL";
    }

    query += " ORDER BY u.created_at DESC";

    const [rows] = await pool.query(query, params);

    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
  } catch (err) {
    console.error("GET ALL ASSOCIATION LEADERS ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

module.exports = {
  getPendingAssociationLeaders,
  approveAssociationLeader,
  rejectAssociationLeader,
  getAllAssociationLeaders,
};

