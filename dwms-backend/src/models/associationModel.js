// models/associationModel.js

const createAssociationTable = `
CREATE TABLE IF NOT EXISTS associations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  leader_id INT NOT NULL,
  sub_city VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_association_leader
    FOREIGN KEY (leader_id) REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB;
`;

const createAssociationKebeleTable = `
CREATE TABLE IF NOT EXISTS association_kebeles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  association_id INT NOT NULL,
  kebele_id INT NOT NULL,
  status VARCHAR(50) DEFAULT 'ASSIGNED',
  assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_assoc_kebele_assoc
    FOREIGN KEY (association_id) REFERENCES associations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_assoc_kebele_kebele
    FOREIGN KEY (kebele_id) REFERENCES kebeles(id)
    ON DELETE CASCADE,
  UNIQUE KEY unique_assoc_kebele (association_id, kebele_id)
) ENGINE=InnoDB;
`;

module.exports = { createAssociationTable, createAssociationKebeleTable };

