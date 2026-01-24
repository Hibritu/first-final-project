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
      LEFT JOIN users u ON rr.sub_city_admin_id = u.user_id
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

    let rows;
    try {
      const [queryRows] = await pool.query(query, params);
      rows = queryRows;
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        rows = [];
      } else {
        throw err;
      }
    }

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

    try {
      await pool.query("SELECT 1 FROM resource_requests LIMIT 1");
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        return res.status(501).json({
          success: false,
          error: "Resource requests feature is not available: resource_requests table is missing"
        });
      }
      throw err;
    }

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

    let rows;
    try {
      let query = `
        SELECT 
          p.id,
          p.title,
          p.description,
          p.category,
          p.effective_date,
          p.status,
          p.created_at,
          p.updated_at,
          u.name as created_by_name
        FROM policies p
        LEFT JOIN users u ON p.created_by = u.user_id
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

      const [queryRows] = await pool.query(query, params);
      rows = queryRows;
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        rows = [];
      } else {
        throw err;
      }
    }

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
    const { title, description, category, effective_date, status } = req.body;
    const created_by = req.user.id;

    try {
      await pool.query("SELECT 1 FROM policies LIMIT 1");
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        return res.status(501).json({
          success: false,
          error: "Policies feature is not available: policies table is missing"
        });
      }
      throw err;
    }

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        error: "Title and description are required"
      });
    }

    const [result] = await pool.query(
      `INSERT INTO policies (title, description, category, effective_date, status, created_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description, category || null, effective_date || null, status || 'Active', created_by]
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
    const { title, description, category, effective_date, status } = req.body;

    try {
      await pool.query("SELECT 1 FROM policies LIMIT 1");
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        return res.status(501).json({
          success: false,
          error: "Policies feature is not available: policies table is missing"
        });
      }
      throw err;
    }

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

    try {
      await pool.query("SELECT 1 FROM policies LIMIT 1");
    } catch (err) {
      if (err?.code === 'ER_NO_SUCH_TABLE') {
        return res.status(501).json({
          success: false,
          error: "Policies feature is not available: policies table is missing"
        });
      }
      throw err;
    }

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
// Get city admin dashboard data - FIXED VERSION
const getDashboard = async (req, res) => {
  try {
    // 1. Total waste (simple)
    const [wasteStats] = await pool.query(
      `SELECT COUNT(*) * 50 as total_waste_collected_kg
       FROM customer_requests WHERE status = 'Completed'`
    );

    // 2. Resource alerts (simple)
    let resourceAlerts = [{ count: 0 }];
    try {
      const [resourceAlertRows] = await pool.query(
        `SELECT COUNT(*) as count FROM resource_requests 
         WHERE status = 'Pending' AND priority IN ('HIGH', 'URGENT')`
      );
      resourceAlerts = resourceAlertRows;
    } catch (err) {
      if (err?.code !== 'ER_NO_SUCH_TABLE') {
        throw err;
      }
    }

    // 3. Weekly/Monthly avg (simple)
    const [weeklyAvg] = await pool.query(
      `SELECT COUNT(*) * 50 / 7 as weekly_avg_kg
       FROM customer_requests 
       WHERE status = 'Completed' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)`
    );
    const [monthlyAvg] = await pool.query(
      `SELECT COUNT(*) * 50 / 30 as monthly_avg_kg
       FROM customer_requests 
       WHERE status = 'Completed' AND created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)`
    );

    // 4. FIXED: Sub-cities with delays (SIMPLIFIED - no complex GREATEST/CASE)
    const [delayedSubCities] = await pool.query(
      `SELECT 
        sc.sub_city_id as sub_city_id,
        sc.name as sub_city_name,
        DATEDIFF(CURDATE(), COALESCE(MAX(k.last_collection_date), DATE_SUB(CURDATE(), INTERVAL 3 DAY))) as delay_days
       FROM sub_cities sc
       LEFT JOIN kebeles k ON sc.sub_city_id = k.sub_city_id
       GROUP BY sc.sub_city_id, sc.name
       HAVING delay_days > 1 OR MAX(k.fill_level_percent) > 80  -- Simple delay logic
       ORDER BY delay_days DESC
       LIMIT 10`
    );

    res.json({
      success: true,
      data: {
        total_waste_collected_kg: parseInt(wasteStats[0].total_waste_collected_kg) || 0,
        subcities_with_delays: delayedSubCities,
        resource_shortage_alerts: parseInt(resourceAlerts[0].count) || 0,
        trend: {
          weekly_avg_kg: Math.round(parseFloat(weeklyAvg[0].weekly_avg_kg) || 0),
          monthly_avg_kg: Math.round(parseFloat(monthlyAvg[0].monthly_avg_kg) || 0)
        }
      }
    });
  } catch (err) {
    console.error("DASHBOARD ERROR:", {
      message: err.message,
      sqlMessage: err.sqlMessage,
      code: err.code,
      query: err.sql || 'unknown'
    });
    res.status(500).json({
      success: false,
      error: `Dashboard query failed: ${err.sqlMessage || err.message}`
    });
  }
};


// Get sub-cities overview
const getSubCities = async (req, res) => {
  try {
    const [subCities] = await pool.query(
      `SELECT 
        sc.sub_city_id as subcity_id,
        sc.name,
        COUNT(DISTINCT k.kebele_id) as kebele_count,
        COUNT(DISTINCT CASE WHEN cr.status = 'Pending' THEN cr.request_id END) as pending_collections,
        CASE 
          WHEN COUNT(DISTINCT cr.request_id) > 0 THEN
            LEAST(100, ROUND(
              (COUNT(DISTINCT CASE WHEN cr.status = 'Completed' THEN cr.request_id END) * 100.0) / 
              NULLIF(COUNT(DISTINCT cr.request_id), 0), 2
            ))
          ELSE 0
        END as resource_utilization_percent
      FROM sub_cities sc
      LEFT JOIN kebeles k ON sc.sub_city_id = k.sub_city_id
      LEFT JOIN customer_requests cr ON k.kebele_id = cr.kebele_id
      GROUP BY sc.sub_city_id, sc.name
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
    const subCityId = Number.parseInt(req.params.id, 10);
    if (!Number.isFinite(subCityId)) {
      return res.status(400).json({
        success: false,
        error: "Invalid sub-city id"
      });
    }

    const [subCityRows] = await pool.query(
      "SELECT sub_city_id, name FROM sub_cities WHERE sub_city_id = ? LIMIT 1",
      [subCityId]
    );

    if (!subCityRows.length) {
      return res.status(404).json({
        success: false,
        error: "Sub-city not found"
      });
    }

    const subCityName = subCityRows[0].name;

    // Get kebeles in this sub-city
    const [kebeles] = await pool.query(
      `SELECT 
        k.kebele_id,
        k.name,
        k.fill_level_percent,
        k.last_collection_date
      FROM kebeles k
      WHERE k.sub_city_id = ?`,
      [subCityId]
    );

    // Get associations in this sub-city
    const [associations] = await pool.query(
      `SELECT 
        a.association_id,
        a.name
      FROM associations a
      WHERE a.sub_city_id = ?
      ORDER BY a.name ASC`,
      [subCityId]
    );

    // Get aggregate citizen requests
    const [citizenRequests] = await pool.query(
      `SELECT 
        cr.request_type,
        COUNT(*) as count,
        COUNT(CASE WHEN cr.status = 'Pending' THEN 1 END) as pending_count,
        COUNT(CASE WHEN cr.status = 'Completed' THEN 1 END) as completed_count
      FROM customer_requests cr
      JOIN kebeles k ON cr.kebele_id = k.kebele_id
      WHERE k.sub_city_id = ?
      GROUP BY cr.request_type`,
      [subCityId]
    );

    // Get total statistics
    const [stats] = await pool.query(
      `SELECT 
        COUNT(DISTINCT k.kebele_id) as total_kebeles,
        COUNT(DISTINCT a.association_id) as total_associations,
        COUNT(DISTINCT uk.user_id) as total_citizens,
        COUNT(DISTINCT cr.request_id) as total_waste_requests,
        COUNT(DISTINCT CASE WHEN cr.status = 'Completed' THEN cr.request_id END) as completed_requests,
        COUNT(DISTINCT CASE WHEN cr.status = 'Pending' THEN cr.request_id END) as pending_waste_requests,
        AVG(k.fill_level_percent) as avg_fill_level
      FROM kebeles k
      LEFT JOIN associations a ON k.sub_city_id = a.sub_city_id
      LEFT JOIN user_kebeles uk ON k.kebele_id = uk.kebele_id
      LEFT JOIN customer_requests cr ON k.kebele_id = cr.kebele_id
      WHERE k.sub_city_id = ?`,
      [subCityId]
    );

    res.json({
      success: true,
      data: {
        sub_city: subCityName,
        statistics: stats[0] || {},
        kebeles: kebeles,
        associations: associations.map(assoc => ({
          association_id: assoc.association_id,
          name: assoc.name,
          assigned_kebeles: 0,
          completed_last_week: 0,
          pending_requests: 0,
          pending_customer_requests: 0,
          performance_status: "Inactive"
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

