const pool = require("../config/db");

// Citizen creates request
const createRequest = async (req, res) => {
  try {
    const { waste_type, description, address } = req.body;
    const file = req.file; // from Multer

    if (!waste_type || !address || !file) {
      return res
        .status(400)
        .json({ error: "Waste type, address & national ID image required" });
    }

    const national_id_image = file.path; // or file.filename

    const result = await pool.query(
      `INSERT INTO waste_requests (user_id, waste_type, description, address, national_id_image)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.id, waste_type, description, address, national_id_image]
    );

    res
      .status(201)
      .json({ message: "Request submitted", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// List requests
const listRequests = async (req, res) => {
  try {
    const query =
      req.user.role === "Admin"
        ? "SELECT * FROM waste_requests ORDER BY created_at DESC"
        : "SELECT * FROM waste_requests WHERE user_id=$1 ORDER BY created_at DESC";

    const params = req.user.role === "Admin" ? [] : [req.user.id];

    const { rows } = await pool.query(query, params);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Admin updates status
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const allowed = ["Pending", "Approved", "In-Progress", "Completed", "Rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const result = await pool.query(
      "UPDATE waste_requests SET status=$1 WHERE id=$2 RETURNING *",
      [status, id]
    );

    if (!result.rows.length)
      return res.status(404).json({ error: "Request not found" });

    res.json({ message: "Status updated", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createRequest,
  listRequests,
  updateStatus,
};
