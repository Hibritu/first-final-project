// models/resourceRequestModel.js

const createResourceRequestTable = `
CREATE TABLE IF NOT EXISTS resource_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sub_city_admin_id INT NOT NULL,
  sub_city VARCHAR(255) NOT NULL,
  request_type VARCHAR(100) NOT NULL,
  resource_category VARCHAR(100),
  description TEXT,
  quantity INT,
  priority VARCHAR(50) DEFAULT 'NORMAL',
  status VARCHAR(50) DEFAULT 'Pending',
  city_admin_response TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_resource_request_admin
    FOREIGN KEY (sub_city_admin_id) REFERENCES users(user_id)
    ON DELETE CASCADE
) ENGINE=InnoDB;
`;

module.exports = { createResourceRequestTable };

