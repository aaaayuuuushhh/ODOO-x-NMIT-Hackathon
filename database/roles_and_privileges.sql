DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dayflow_admin_role') THEN
        CREATE ROLE dayflow_admin_role;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dayflow_employee_role') THEN
        CREATE ROLE dayflow_employee_role;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dayflow_admin_user') THEN
        CREATE ROLE dayflow_admin_user WITH LOGIN PASSWORD 'AdminSecurePass123!';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'dayflow_employee_user') THEN
        CREATE ROLE dayflow_employee_user WITH LOGIN PASSWORD 'EmployeeSecurePass123!';
    END IF;
END $$;

GRANT dayflow_admin_role TO dayflow_admin_user;
GRANT dayflow_employee_role TO dayflow_employee_user;

GRANT USAGE ON SCHEMA public TO dayflow_admin_role, dayflow_employee_role;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO dayflow_admin_role;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO dayflow_admin_role;
GRANT ALL PRIVILEGES ON ALL FUNCTIONS IN SCHEMA public TO dayflow_admin_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON TABLES TO dayflow_admin_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON SEQUENCES TO dayflow_admin_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL PRIVILEGES ON FUNCTIONS TO dayflow_admin_role;

GRANT SELECT ON users, employees, attendance, leave_requests, salary_structures, payroll_records, documents, notifications TO dayflow_employee_role;
GRANT INSERT ON attendance, leave_requests, documents TO dayflow_employee_role;
GRANT UPDATE (address, phone, profile_picture) ON employees TO dayflow_employee_role;
GRANT UPDATE (check_out, total_hours) ON attendance TO dayflow_employee_role;
GRANT UPDATE (is_read) ON notifications TO dayflow_employee_role;
GRANT UPDATE (email, password_hash) ON users TO dayflow_employee_role;

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE salary_structures ENABLE ROW LEVEL SECURITY;
ALTER TABLE payroll_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS admin_all_access_users ON users;
CREATE POLICY admin_all_access_users ON users
    TO dayflow_admin_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS admin_all_access_employees ON employees;
CREATE POLICY admin_all_access_employees ON employees
    TO dayflow_admin_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS admin_all_access_attendance ON attendance;
CREATE POLICY admin_all_access_attendance ON attendance
    TO dayflow_admin_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS admin_all_access_leave_requests ON leave_requests;
CREATE POLICY admin_all_access_leave_requests ON leave_requests
    TO dayflow_admin_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS admin_all_access_salary_structures ON salary_structures;
CREATE POLICY admin_all_access_salary_structures ON salary_structures
    TO dayflow_admin_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS admin_all_access_payroll_records ON payroll_records;
CREATE POLICY admin_all_access_payroll_records ON payroll_records
    TO dayflow_admin_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS admin_all_access_documents ON documents;
CREATE POLICY admin_all_access_documents ON documents
    TO dayflow_admin_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS admin_all_access_notifications ON notifications;
CREATE POLICY admin_all_access_notifications ON notifications
    TO dayflow_admin_role
    USING (true)
    WITH CHECK (true);

DROP POLICY IF EXISTS employee_select_users ON users;
CREATE POLICY employee_select_users ON users
    FOR SELECT
    TO dayflow_employee_role
    USING (id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_update_users ON users;
CREATE POLICY employee_update_users ON users
    FOR UPDATE
    TO dayflow_employee_role
    USING (id = NULLIF(current_setting('app.current_user_id', true), '')::uuid)
    WITH CHECK (id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_select_employees ON employees;
CREATE POLICY employee_select_employees ON employees
    FOR SELECT
    TO dayflow_employee_role
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_update_employees ON employees;
CREATE POLICY employee_update_employees ON employees
    FOR UPDATE
    TO dayflow_employee_role
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_select_attendance ON attendance;
CREATE POLICY employee_select_attendance ON attendance
    FOR SELECT
    TO dayflow_employee_role
    USING (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_insert_attendance ON attendance;
CREATE POLICY employee_insert_attendance ON attendance
    FOR INSERT
    TO dayflow_employee_role
    WITH CHECK (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_update_attendance ON attendance;
CREATE POLICY employee_update_attendance ON attendance
    FOR UPDATE
    TO dayflow_employee_role
    USING (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid)
    WITH CHECK (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_select_leave ON leave_requests;
CREATE POLICY employee_select_leave ON leave_requests
    FOR SELECT
    TO dayflow_employee_role
    USING (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_insert_leave ON leave_requests;
CREATE POLICY employee_insert_leave ON leave_requests
    FOR INSERT
    TO dayflow_employee_role
    WITH CHECK (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_select_salary ON salary_structures;
CREATE POLICY employee_select_salary ON salary_structures
    FOR SELECT
    TO dayflow_employee_role
    USING (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_select_payroll ON payroll_records;
CREATE POLICY employee_select_payroll ON payroll_records
    FOR SELECT
    TO dayflow_employee_role
    USING (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_select_documents ON documents;
CREATE POLICY employee_select_documents ON documents
    FOR SELECT
    TO dayflow_employee_role
    USING (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_insert_documents ON documents;
CREATE POLICY employee_insert_documents ON documents
    FOR INSERT
    TO dayflow_employee_role
    WITH CHECK (employee_id = NULLIF(current_setting('app.current_employee_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_select_notifications ON notifications;
CREATE POLICY employee_select_notifications ON notifications
    FOR SELECT
    TO dayflow_employee_role
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);

DROP POLICY IF EXISTS employee_update_notifications ON notifications;
CREATE POLICY employee_update_notifications ON notifications
    FOR UPDATE
    TO dayflow_employee_role
    USING (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid)
    WITH CHECK (user_id = NULLIF(current_setting('app.current_user_id', true), '')::uuid);
