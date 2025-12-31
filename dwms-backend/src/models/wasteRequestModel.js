// models/wasteRequestModel.js

const createWasteRequestTable = `
CREATE TABLE IF NOT EXISTS waste_requests (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  waste_type VARCHAR(100) NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

module.exports = { createWasteRequestTable };
