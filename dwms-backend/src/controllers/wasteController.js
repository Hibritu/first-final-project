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

    const [insertResult] = await pool.query(
  `INSERT INTO waste_requests (user_id, waste_type, description, address, national_id_image)
   VALUES (?, ?, ?, ?, ?)`,
  [req.user.id, waste_type, description, address, national_id_image]
);

const insertedId = insertResult.insertId;
const [rows] = await pool.query(
  "SELECT * FROM waste_requests WHERE id = ?",
  [insertedId]
);

res.status(201).json({ message: "Request submitted", data: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// List requests
const listRequests = async (req, res) => {
  try {
    const canSeeAll = req.user.role === "Admin" || req.user.role === "Sub-City Admin" || req.user.role === "City-Admin";
    const query = canSeeAll
      ? "SELECT * FROM waste_requests ORDER BY created_at DESC"
      : "SELECT * FROM waste_requests WHERE user_id=? ORDER BY created_at DESC";

    const params = canSeeAll ? [] : [req.user.id];

    const [rows] = await pool.query(query, params);

    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Sub-City Admin, City-Admin or Admin updates status
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const { id } = req.params;

    const allowed = ["Pending", "Approved", "In-Progress", "Completed", "Rejected"];
    if (!allowed.includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    await pool.query(
      "UPDATE waste_requests SET status=? WHERE id=?",
      [status, id]
    );

    const [rows] = await pool.query(
      "SELECT * FROM waste_requests WHERE id=?",
      [id]
    );

    if (!rows.length)
      return res.status(404).json({ error: "Request not found" });

    res.json({ message: "Status updated", data: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createRequest,
  listRequests,
  updateStatus,
};
