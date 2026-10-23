-- Fictional ServiceHub demonstration data.
-- Run once on a fresh database AFTER schema.sql.
INSERT INTO service_categories (id, name, description, base_price, status) VALUES
(1, 'Electrician', 'Electrical repair and installation', 399.00, 'ACTIVE'),
(2, 'Plumber', 'Plumbing and leakage repair', 349.00, 'ACTIVE'),
(3, 'AC Repair', 'Air conditioning servicing and repair', 599.00, 'ACTIVE'),
(4, 'Cleaning', 'Home cleaning services', 499.00, 'ACTIVE'),
(5, 'Carpenter', 'Furniture and woodwork repairs', 449.00, 'ACTIVE'),
(6, 'Appliance Repair', 'Household appliance troubleshooting', 549.00, 'ACTIVE');

-- 0000000000 is a fictional placeholder; no real contact details are included.
INSERT INTO workers (id, worker_name, phone_number, verification_status, availability_status) VALUES
(1, 'Demo Worker A', '0000000000', 'Verified', 'AVAILABLE'),
(2, 'Demo Worker B', '0000000000', 'Verified', 'AVAILABLE'),
(3, 'Demo Worker C', '0000000000', 'Verified', 'AVAILABLE'),
(4, 'Demo Worker D', '0000000000', 'Verified', 'AVAILABLE');

INSERT INTO worker_services (worker_id, service_category_id) VALUES
(1, 1), (1, 6), (2, 2), (2, 5), (3, 3), (3, 6), (4, 1), (4, 4);
