// models/userKebeleModel.js

const createUserKebeleTable = `
CREATE TABLE IF NOT EXISTS user_kebeles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  kebele_id INT NOT NULL,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_user_kebele_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_user_kebele_kebele
    FOREIGN KEY (kebele_id) REFERENCES kebeles(id)
    ON DELETE CASCADE,
  UNIQUE KEY unique_user_kebele (user_id, kebele_id)
) ENGINE=InnoDB;
`;

module.exports = { createUserKebeleTable };

