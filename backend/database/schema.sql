-- ServiceHub core schema (MySQL 8+)
-- Run against a newly created, empty database.
CREATE TABLE IF NOT EXISTS workers (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  worker_name VARCHAR(100) NOT NULL,
  phone_number VARCHAR(15) NOT NULL,
  aggregator VARCHAR(150) DEFAULT NULL,
  state VARCHAR(100) DEFAULT NULL,
  workplace_name VARCHAR(150) DEFAULT NULL,
  submitted_place VARCHAR(150) DEFAULT NULL,
  verification_status VARCHAR(50) DEFAULT 'Pending',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  availability_status VARCHAR(20) DEFAULT 'AVAILABLE'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_categories (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(255) DEFAULT NULL,
  base_price DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) DEFAULT 'ACTIVE',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS worker_services (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  worker_id INT NOT NULL,
  service_category_id INT NOT NULL,
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT unique_worker_service UNIQUE (worker_id, service_category_id),
  CONSTRAINT fk_worker_service_worker FOREIGN KEY (worker_id) REFERENCES workers(id) ON DELETE CASCADE,
  CONSTRAINT fk_worker_service_category FOREIGN KEY (service_category_id) REFERENCES service_categories(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS service_requests (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  customer_phone VARCHAR(10) NOT NULL,
  service_category_id INT NOT NULL,
  description VARCHAR(500) NOT NULL,
  address VARCHAR(255) NOT NULL,
  preferred_date DATE NOT NULL,
  preferred_time TIME NOT NULL,
  status VARCHAR(20) DEFAULT 'OPEN',
  created_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_service_category FOREIGN KEY (service_category_id) REFERENCES service_categories(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS job_assignments (
  id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  service_request_id INT NOT NULL,
  worker_id INT NOT NULL,
  assignment_status VARCHAR(30) DEFAULT 'ASSIGNED',
  assigned_at TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT unique_request_assignment UNIQUE (service_request_id),
  CONSTRAINT fk_assignment_request FOREIGN KEY (service_request_id) REFERENCES service_requests(id),
  CONSTRAINT fk_assignment_worker FOREIGN KEY (worker_id) REFERENCES workers(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
