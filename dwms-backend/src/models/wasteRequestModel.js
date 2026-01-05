// models/wasteRequestModel.js

const createWasteRequestTable = `
CREATE TABLE IF NOT EXISTS waste_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  waste_type VARCHAR(100) NOT NULL,
  description TEXT,
  address TEXT NOT NULL,
  national_id_image VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_waste_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;
`;

module.exports = { createWasteRequestTable };
