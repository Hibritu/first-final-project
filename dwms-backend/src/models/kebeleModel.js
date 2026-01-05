// models/kebeleModel.js

const createKebeleTable = `
CREATE TABLE IF NOT EXISTS kebeles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  sub_city VARCHAR(255),
  fill_level_percent INT DEFAULT 0,
  status VARCHAR(50) DEFAULT 'NORMAL',
  last_collection_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;
`;

module.exports = { createKebeleTable };

