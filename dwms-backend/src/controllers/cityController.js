const pool = require("../config/db");

// Get resource requests from sub-cities
const getResourceRequests = async (req, res) => {
  try {
    const { status, sub_city } = req.query;

    let query = `
      SELECT 
        rr.id,
        rr.sub_city,
        rr.request_type,
        rr.resource_category,
        rr.description,
        rr.quantity,
        rr.priority,
        rr.status,
        rr.city_admin_response,
        rr.created_at,
        rr.updated_at,
        u.name as requested_by
      FROM resource_requests rr
      JOIN users u ON rr.sub_city_admin_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (status) {
      query += " AND rr.status = ?";
      params.push(status);
    }

    if (sub_city) {
      query += " AND rr.sub_city = ?";
      params.push(sub_city);
    }

    query += " ORDER BY rr.created_at DESC";

    const [rows] = await pool.query(query, params);

    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
  } catch (err) {
    console.error("GET RESOURCE REQUESTS ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Update resource request status (approve/reject)
const updateResourceRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, city_admin_response } = req.body;

    if (!status) {
      return res.status(400).json({
        success: false,
        error: "Status is required"
      });
    }

    const allowedStatuses = ["Pending", "Approved", "Rejected", "In-Progress", "Completed"];
    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: "Invalid status"
      });
    }

    await pool.query(
      `UPDATE resource_requests 
       SET status = ?, city_admin_response = ?, updated_at = NOW()
       WHERE id = ?`,
      [status, city_admin_response || null, id]
    );

    const [rows] = await pool.query(
      "SELECT * FROM resource_requests WHERE id = ?",
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        error: "Resource request not found"
      });
    }

    res.json({
      success: true,
      message: "Resource request updated successfully",
      data: rows[0]
    });
  } catch (err) {
    console.error("UPDATE RESOURCE REQUEST ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Get all policies
const getPolicies = async (req, res) => {
  try {
    const { category, status } = req.query;

    let query = `
      SELECT 
        p.id,
        p.title,
        p.category,
        p.description,
        p.effective_date,
        p.status,
        p.created_at,
        p.updated_at,
        u.name as created_by_name
      FROM policies p
      LEFT JOIN users u ON p.created_by = u.id
      WHERE 1=1
    `;

    const params = [];

    if (category) {
      query += " AND p.category = ?";
      params.push(category);
    }

    if (status) {
      query += " AND p.status = ?";
      params.push(status);
    }

    query += " ORDER BY p.created_at DESC";

    const [rows] = await pool.query(query, params);

    res.json({
      success: true,
      data: rows,
      count: rows.length
    });
  } catch (err) {
    console.error("GET POLICIES ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Create new policy
const createPolicy = async (req, res) => {
  try {
    const { title, category, description, effective_date, status } = req.body;
    const userId = req.user.id;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        error: "Title and description are required"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO policies (title, category, description, effective_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        title,
        category || null,
        description,
        effective_date || null,
        status || "Active",
        userId
      ]
    );

    const [rows] = await pool.query(
      "SELECT * FROM policies WHERE id = ?",
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Policy created successfully",
      data: rows[0]
    });
  } catch (err) {
    console.error("CREATE POLICY ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Update policy
const updatePolicy = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, description, effective_date, status } = req.body;

    const updateFields = [];
    const params = [];

    if (title) {
      updateFields.push("title = ?");
      params.push(title);
    }
    if (category !== undefined) {
      updateFields.push("category = ?");
      params.push(category);
    }
    if (description) {
      updateFields.push("description = ?");
      params.push(description);
    }
    if (effective_date) {
      updateFields.push("effective_date = ?");
      params.push(effective_date);
    }
    if (status) {
      updateFields.push("status = ?");
      params.push(status);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        error: "No fields to update"
      });
    }

    updateFields.push("updated_at = NOW()");
    params.push(id);

    await pool.query(
      `UPDATE policies SET ${updateFields.join(", ")} WHERE id = ?`,
      params
    );

    const [rows] = await pool.query(
      "SELECT * FROM policies WHERE id = ?",
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        error: "Policy not found"
      });
    }

    res.json({
      success: true,
      message: "Policy updated successfully",
      data: rows[0]
    });
  } catch (err) {
    console.error("UPDATE POLICY ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Delete policy
const deletePolicy = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await pool.query(
      "SELECT * FROM policies WHERE id = ?",
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({
        success: false,
        error: "Policy not found"
      });
    }

    await pool.query("DELETE FROM policies WHERE id = ?", [id]);

    res.json({
      success: true,
      message: "Policy deleted successfully"
    });
  } catch (err) {
    console.error("DELETE POLICY ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Get city admin dashboard data
const getDashboard = async (req, res) => {
  try {
    // Total waste collected in kg (estimate: average 50kg per completed request)
    // If weight_kg column exists, use SUM, otherwise estimate
    const [wasteStats] = await pool.query(
      `SELECT 
        COALESCE(SUM(COALESCE(weight_kg, 50)), COUNT(*) * 50) as total_waste_collected_kg
       FROM waste_requests
       WHERE status = 'Completed'`
    );

    // Sub-cities with delays - calculate delay days
    const [delayedSubCities] = await pool.query(
      `SELECT 
        sc.id as subcity_id,
        GREATEST(
          DATEDIFF(CURDATE(), COALESCE(MAX(k.last_collection_date), DATE_SUB(CURDATE(), INTERVAL 5 DAY))),
          CASE 
            WHEN COUNT(CASE WHEN k.fill_level_percent > 80 THEN 1 END) > 0 THEN 1
            WHEN COUNT(CASE WHEN wr.status = 'Pending' THEN 1 END) > 5 THEN 1
            ELSE 0
          END
        ) as delay_days
       FROM sub_cities sc
       LEFT JOIN kebeles k ON sc.name = k.sub_city
       LEFT JOIN user_kebeles uk ON k.id = uk.kebele_id
       LEFT JOIN waste_requests wr ON uk.user_id = wr.user_id AND wr.status = 'Pending'
       GROUP BY sc.id, sc.name
       HAVING delay_days > 0
       ORDER BY delay_days DESC`
    );

    // Resource shortage alerts count
    const [resourceAlerts] = await pool.query(
      `SELECT COUNT(*) as count
       FROM resource_requests
       WHERE status = 'Pending' AND priority IN ('HIGH', 'URGENT')`
    );

    // Weekly average (last 7 days)
    const [weeklyAvg] = await pool.query(
      `SELECT 
        COALESCE(SUM(COALESCE(weight_kg, 50)), COUNT(*) * 50) / 7 as weekly_avg_kg
       FROM waste_requests
       WHERE status = 'Completed'
       AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`
    );

    // Monthly average (last 30 days)
    const [monthlyAvg] = await pool.query(
      `SELECT 
        COALESCE(SUM(COALESCE(weight_kg, 50)), COUNT(*) * 50) / 30 as monthly_avg_kg
       FROM waste_requests
       WHERE status = 'Completed'
       AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`
    );

    res.json({
      success: true,
      data: {
        total_waste_collected_kg: Math.round(wasteStats[0]?.total_waste_collected_kg || 0),
        subcities_with_delays: delayedSubCities.map(item => ({
          subcity_id: item.subcity_id,
          delay_days: item.delay_days || 0
        })),
        resource_shortage_alerts: resourceAlerts[0]?.count || 0,
        trend: {
          weekly_avg_kg: Math.round(weeklyAvg[0]?.weekly_avg_kg || 0),
          monthly_avg_kg: Math.round(monthlyAvg[0]?.monthly_avg_kg || 0)
        }
      }
    });
  } catch (err) {
    console.error("GET DASHBOARD ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Get sub-cities overview
const getSubCities = async (req, res) => {
  try {
    const [subCities] = await pool.query(
      `SELECT 
        sc.id as subcity_id,
        sc.name,
        COUNT(DISTINCT k.id) as kebele_count,
        COUNT(DISTINCT CASE WHEN wr.status = 'Pending' THEN wr.id END) as pending_collections,
        CASE 
          WHEN COUNT(DISTINCT k.id) > 0 THEN
            LEAST(100, ROUND(
              (COUNT(DISTINCT CASE WHEN wr.status = 'Completed' THEN wr.id END) * 100.0) / 
              NULLIF(COUNT(DISTINCT wr.id), 0), 2
            ))
          ELSE 0
        END as resource_utilization_percent
      FROM sub_cities sc
      LEFT JOIN kebeles k ON sc.name = k.sub_city
      LEFT JOIN user_kebeles uk ON k.id = uk.kebele_id
      LEFT JOIN waste_requests wr ON uk.user_id = wr.user_id
      GROUP BY sc.id, sc.name
      ORDER BY sc.name ASC`
    );

    res.json({
      success: true,
      data: subCities.map(item => ({
        subcity_id: item.subcity_id,
        name: item.name,
        kebele_count: item.kebele_count || 0,
        pending_collections: item.pending_collections || 0,
        resource_utilization_percent: item.resource_utilization_percent || 0
      }))
    });
  } catch (err) {
    console.error("GET SUB CITIES ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

// Get sub-city detail summary
const getSubCitySummary = async (req, res) => {
  try {
    const { id } = req.params; // sub_city name or we can use a different identifier

    // Get sub-city name from kebeles or use id as sub_city name
    const [subCityCheck] = await pool.query(
      "SELECT DISTINCT sub_city FROM kebeles WHERE sub_city = ? LIMIT 1",
      [id]
    );

    if (!subCityCheck.length) {
      return res.status(404).json({
        success: false,
        error: "Sub-city not found"
      });
    }

    const subCityName = subCityCheck[0].sub_city;

    // Get kebeles in this sub-city
    const [kebeles] = await pool.query(
      `SELECT 
        k.id,
        k.name,
        k.fill_level_percent,
        k.status,
        k.last_collection_date
      FROM kebeles k
      WHERE k.sub_city = ?`,
      [subCityName]
    );

    // Get associations in this sub-city with performance
    const [associations] = await pool.query(
      `SELECT 
        a.id,
        a.name,
        COUNT(DISTINCT ak.kebele_id) as assigned_kebeles,
        COUNT(DISTINCT CASE WHEN wr.status = 'Completed' AND DATE(wr.created_at) >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) THEN wr.id END) as completed_last_week,
        COUNT(DISTINCT CASE WHEN wr.status = 'Pending' THEN wr.id END) as pending_requests,
        COUNT(DISTINCT CASE WHEN cr.status = 'Pending' THEN cr.id END) as pending_customer_requests
      FROM associations a
      LEFT JOIN association_kebeles ak ON a.id = ak.association_id
      LEFT JOIN user_kebeles uk ON ak.kebele_id = uk.kebele_id
      LEFT JOIN waste_requests wr ON uk.user_id = wr.user_id
      LEFT JOIN customer_requests cr ON uk.kebele_id = cr.kebele_id
      WHERE a.sub_city = ?
      GROUP BY a.id, a.name`,
      [subCityName]
    );

    // Get aggregate citizen requests
    const [citizenRequests] = await pool.query(
      `SELECT 
        cr.request_type,
        COUNT(*) as count,
        COUNT(CASE WHEN cr.status = 'Pending' THEN 1 END) as pending_count,
        COUNT(CASE WHEN cr.status = 'Completed' THEN 1 END) as completed_count
      FROM customer_requests cr
      JOIN user_kebeles uk ON cr.user_id = uk.user_id
      JOIN kebeles k ON uk.kebele_id = k.id
      WHERE k.sub_city = ?
      GROUP BY cr.request_type`,
      [subCityName]
    );

    // Get total statistics
    const [stats] = await pool.query(
      `SELECT 
        COUNT(DISTINCT k.id) as total_kebeles,
        COUNT(DISTINCT a.id) as total_associations,
        COUNT(DISTINCT uk.user_id) as total_citizens,
        COUNT(DISTINCT wr.id) as total_waste_requests,
        COUNT(DISTINCT CASE WHEN wr.status = 'Completed' THEN wr.id END) as completed_requests,
        COUNT(DISTINCT CASE WHEN wr.status = 'Pending' THEN wr.id END) as pending_waste_requests,
        AVG(k.fill_level_percent) as avg_fill_level
      FROM kebeles k
      LEFT JOIN associations a ON k.sub_city = a.sub_city
      LEFT JOIN user_kebeles uk ON k.id = uk.kebele_id
      LEFT JOIN waste_requests wr ON uk.user_id = wr.user_id
      WHERE k.sub_city = ?`,
      [subCityName]
    );

    res.json({
      success: true,
      data: {
        sub_city: subCityName,
        statistics: stats[0] || {},
        kebeles: kebeles,
        associations: associations.map(assoc => ({
          ...assoc,
          performance_status: assoc.completed_last_week > 0 ? "Active" : "Inactive"
        })),
        citizen_requests_aggregate: citizenRequests
      }
    });
  } catch (err) {
    console.error("GET SUB CITY SUMMARY ERROR:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Internal server error"
    });
  }
};

module.exports = {
  getDashboard,
  getSubCities,
  getSubCitySummary,
  getResourceRequests,
  updateResourceRequest,
  getPolicies,
  createPolicy,
  updatePolicy,
  deletePolicy,
};

