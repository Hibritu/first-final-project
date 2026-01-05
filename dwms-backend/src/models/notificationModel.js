// models/notificationModel.js

const createNotificationTable = `
CREATE TABLE IF NOT EXISTS notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  association_id INT NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  target_audience VARCHAR(50) DEFAULT 'ALL',
  kebele_id INT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notification_association
    FOREIGN KEY (association_id) REFERENCES associations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_notification_kebele
    FOREIGN KEY (kebele_id) REFERENCES kebeles(id)
    ON DELETE SET NULL
) ENGINE=InnoDB;
`;

module.exports = { createNotificationTable };

