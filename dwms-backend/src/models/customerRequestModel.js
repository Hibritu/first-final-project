// models/customerRequestModel.js

const createCustomerRequestTable = `
CREATE TABLE IF NOT EXISTS customer_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  kebele_id INT,
  request_type VARCHAR(100) NOT NULL,
  message TEXT,
  status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_customer_request_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_customer_request_kebele
    FOREIGN KEY (kebele_id) REFERENCES kebeles(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;
`;

module.exports = { createCustomerRequestTable };

