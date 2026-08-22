INSERT INTO users (id, employee_id, email, password_hash, role, is_email_verified, is_active) VALUES
('a0000000-0000-0000-0000-000000000001', 'EMP-001', 'admin@dayflow.internal', '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQxMjM0NTY3OA$9S8RzIqN3F4WjKz4Yd5eE+kZ0fH8uL9vP3mN2bV1cA0', 'ADMIN', true, true),
('a0000000-0000-0000-0000-000000000002', 'EMP-002', 'hr@dayflow.internal', '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQxMjM0NTY3OA$9S8RzIqN3F4WjKz4Yd5eE+kZ0fH8uL9vP3mN2bV1cA0', 'HR', true, true),
('a0000000-0000-0000-0000-000000000003', 'EMP-003', 'sarah.connor@dayflow.internal', '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQxMjM0NTY3OA$9S8RzIqN3F4WjKz4Yd5eE+kZ0fH8uL9vP3mN2bV1cA0', 'EMPLOYEE', true, true),
('a0000000-0000-0000-0000-000000000004', 'EMP-004', 'john.doe@dayflow.internal', '$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHQxMjM0NTY3OA$9S8RzIqN3F4WjKz4Yd5eE+kZ0fH8uL9vP3mN2bV1cA0', 'EMPLOYEE', true, true)
ON CONFLICT (email) DO NOTHING;

INSERT INTO employees (id, user_id, employee_id, first_name, last_name, email, phone, address, date_of_birth, joining_date, department, designation, profile_picture) VALUES
('b0000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000001', 'EMP-001', 'Alexander', 'Pierce', 'admin@dayflow.internal', '+1-555-0101', '100 Main HQ Blvd, Suite 500, New York, NY', '1985-04-12', '2020-01-15', 'Executive Management', 'System Administrator', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'),
('b0000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000002', 'EMP-002', 'Eleanor', 'Vance', 'hr@dayflow.internal', '+1-555-0102', '240 Innovation Way, Austin, TX', '1990-08-23', '2021-03-01', 'Human Resources', 'Senior HR Lead', 'https://images.unsplash.com/photo-1580489944761-15a19d654956'),
('b0000000-0000-0000-0000-000000000003', 'a0000000-0000-0000-0000-000000000003', 'EMP-003', 'Sarah', 'Connor', 'sarah.connor@dayflow.internal', '+1-555-0103', '742 Evergreen Terrace, Seattle, WA', '1994-11-05', '2022-06-15', 'Engineering', 'Senior Full Stack Engineer', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'),
('b0000000-0000-0000-0000-000000000004', 'a0000000-0000-0000-0000-000000000004', 'EMP-004', 'John', 'Doe', 'john.doe@dayflow.internal', '+1-555-0104', '89 West Cedar St, Boston, MA', '1996-02-18', '2023-01-10', 'Product Design', 'UI/UX Designer', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d')
ON CONFLICT (email) DO NOTHING;

INSERT INTO salary_structures (id, employee_id, basic_salary, allowances, deductions, effective_from) VALUES
('c0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 9000.00, 3000.00, 1500.00, '2020-01-15'),
('c0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000002', 6500.00, 2000.00, 900.00, '2021-03-01'),
('c0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000003', 7500.00, 2500.00, 1100.00, '2022-06-15'),
('c0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000004', 5500.00, 1500.00, 700.00, '2023-01-10')
ON CONFLICT (employee_id) DO NOTHING;

INSERT INTO attendance (id, employee_id, date, check_in, check_out, status, total_hours) VALUES
('d0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', '2026-08-20', '2026-08-20 09:00:00+00', '2026-08-20 17:30:00+00', 'PRESENT', 8.50),
('d0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000003', '2026-08-21', '2026-08-21 09:15:00+00', '2026-08-21 17:45:00+00', 'PRESENT', 8.50),
('d0000000-0000-0000-0000-000000000003', 'b0000000-0000-0000-0000-000000000004', '2026-08-20', '2026-08-20 09:30:00+00', '2026-08-20 13:30:00+00', 'HALF_DAY', 4.00),
('d0000000-0000-0000-0000-000000000004', 'b0000000-0000-0000-0000-000000000004', '2026-08-21', '2026-08-21 09:05:00+00', '2026-08-21 17:05:00+00', 'PRESENT', 8.00)
ON CONFLICT (employee_id, date) DO NOTHING;

INSERT INTO leave_requests (id, employee_id, leave_type, start_date, end_date, days_count, reason, status, reviewed_by, review_comment) VALUES
('e0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 'PAID', '2026-09-01', '2026-09-03', 3, 'Family annual vacation', 'APPROVED', 'b0000000-0000-0000-0000-000000000002', 'Approved. Enjoy your time off!'),
('e0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000004', 'SICK', '2026-08-25', '2026-08-26', 2, 'Medical checkup and recovery', 'PENDING', NULL, NULL)
ON CONFLICT (id) DO NOTHING;

INSERT INTO payroll_records (id, employee_id, month, year, basic_salary, allowances, deductions, net_salary, status) VALUES
('f0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000003', 7, 2026, 7500.00, 2500.00, 1100.00, 8900.00, 'PAID'),
('f0000000-0000-0000-0000-000000000002', 'b0000000-0000-0000-0000-000000000004', 7, 2026, 5500.00, 1500.00, 700.00, 6300.00, 'PAID')
ON CONFLICT (employee_id, month, year) DO NOTHING;

INSERT INTO notifications (id, user_id, title, message, type, is_read) VALUES
('11000000-0000-0000-0000-000000000001', 'a0000000-0000-0000-0000-000000000003', 'Leave Request Approved', 'Your paid leave request for Sep 01 - Sep 03 was approved by Eleanor Vance.', 'LEAVE', false),
('11000000-0000-0000-0000-000000000002', 'a0000000-0000-0000-0000-000000000004', 'Salary Disbursed', 'Your salary for July 2026 has been credited.', 'PAYROLL', true)
ON CONFLICT (id) DO NOTHING;
