const pool = require("../config/db");

// Get pending Association leaders (not approved yet)
const getPendingAssociationLeaders = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        u.id,
        u.name,
        u.email,
        u.role,
        u.is_verified,
        u.is_approved,
        u.created_at,
        a.id as association_id,
        a.name as association_name
      FROM users u
      LEFT JOIN associations a ON u.id = a.leader_id
      WHERE u.role = 'Association leader' 
      AND (u.is_approved IS NULL OR u.is_approved = FALSE)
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

// Approve Association leader and create association
const approveAssociationLeader = async (req, res) => {
  try {
    const { leader_id, association_name, sub_city, kebele_ids } = req.body;

    if (!leader_id) {
      return res.status(400).json({
        success: false,
        error: "leader_id is required"
      });
    }

    // Check if leader exists and has correct role
    const [leaderRows] = await pool.query(
      "SELECT id, name, email, role, is_approved FROM users WHERE id = ?",
      [leader_id]
    );

    if (!leaderRows.length) {
      return res.status(404).json({
        success: false,
        error: "Association leader not found"
      });
    }

    const leader = leaderRows[0];

    if (leader.role !== "Association leader") {
      return res.status(400).json({
        success: false,
        error: "User is not an Association leader"
      });
    }

    if (leader.is_approved) {
      return res.status(400).json({
        success: false,
        error: "Association leader is already approved"
      });
    }

    // Start transaction
    await pool.query("START TRANSACTION");

    try {
      // Approve the leader
      await pool.query(
        "UPDATE users SET is_approved = TRUE WHERE id = ?",
        [leader_id]
      );

      // Create association if name provided
      let associationId = null;
      if (association_name) {
        // Check if leader already has an association
        const [existingAssoc] = await pool.query(
          "SELECT id FROM associations WHERE leader_id = ?",
          [leader_id]
        );

        if (existingAssoc.length === 0) {
          const [result] = await pool.query(
            `INSERT INTO associations (name, leader_id, sub_city)
             VALUES (?, ?, ?)`,
            [association_name, leader_id, sub_city || null]
          );
          associationId = result.insertId;

          // Assign kebeles if provided
          if (kebele_ids && Array.isArray(kebele_ids) && kebele_ids.length > 0) {
            const placeholders = kebele_ids.map(() => "?").join(",");
            const [kebeleRows] = await pool.query(
              `SELECT id FROM kebeles WHERE id IN (${placeholders})`,
              kebele_ids
            );

            const validKebeleIds = kebeleRows.map(k => k.id);
            if (validKebeleIds.length > 0) {
              const insertValues = validKebeleIds.map(kebeleId => [associationId, kebeleId]);
              const valuesPlaceholders = insertValues.map(() => "(?, ?)").join(",");
              const flatValues = insertValues.flat();

              await pool.query(
                `INSERT INTO association_kebeles (association_id, kebele_id)
                 VALUES ${valuesPlaceholders}`,
                flatValues
              );
            }
          }
        } else {
          associationId = existingAssoc[0].id;
        }
      }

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

// Reject/Unapprove Association leader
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
      "SELECT id, role, is_approved FROM users WHERE id = ?",
      [leader_id]
    );

    if (!leaderRows.length) {
      return res.status(404).json({
        success: false,
        error: "Association leader not found"
      });
    }

    if (leaderRows[0].role !== "Association leader") {
      return res.status(400).json({
        success: false,
        error: "User is not an Association leader"
      });
    }

    await pool.query(
      "UPDATE users SET is_approved = FALSE WHERE id = ?",
      [leader_id]
    );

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

// Get all Association leaders (approved and pending)
const getAllAssociationLeaders = async (req, res) => {
  try {
    const { status } = req.query; // 'approved', 'pending', or undefined for all

    let query = `
      SELECT 
        u.id,
        u.name,
        u.email,
        u.role,
        u.is_verified,
        u.is_approved,
        u.created_at,
        a.id as association_id,
        a.name as association_name
      FROM users u
      LEFT JOIN associations a ON u.id = a.leader_id
      WHERE u.role = 'Association leader'
    `;

    const params = [];

    if (status === 'approved') {
      query += " AND u.is_approved = TRUE";
    } else if (status === 'pending') {
      query += " AND (u.is_approved IS NULL OR u.is_approved = FALSE)";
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

