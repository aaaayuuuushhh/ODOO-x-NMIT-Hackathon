import logging
from datetime import date, datetime
from sqlalchemy import text
from backend.app.extensions import db
from backend.app.models import (
    User, Employee, Attendance, LeaveRequest, SalaryStructure, PayrollRecord, Document, Notification,
    UserRole, AttendanceStatus, LeaveType, LeaveStatus, PayrollStatus
)

logger = logging.getLogger(__name__)

def sync_database():
    """
    Ensures all database tables exist and are synchronized with SQLAlchemy models.
    """
    try:
        db.create_all()
        logger.info("Database schema synchronized successfully.")
        return True, "Database schema synchronized successfully."
    except Exception as e:
        logger.error(f"Failed to synchronize database schema: {str(e)}")
        return False, f"Failed to synchronize database schema: {str(e)}"

def seed_database(force=False):
    """
    Seeds default initial data into the database if empty or if force=True.
    """
    try:
        db.create_all()
        
        # Check if users already exist
        if not force and User.query.first() is not None:
            return True, "Database already contains data. Seeding skipped."

        # Default Argon2 / Werkzeug compatible password hash for 'Password123!'
        # We set secure default password hashes using User.set_password for standard authentication
        
        # 1. Users
        users_data = [
            {
                'id': 'a0000000-0000-0000-0000-000000000001',
                'employee_id': 'EMP-001',
                'email': 'admin@dayflow.demo',
                'role': UserRole.ADMIN,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000002',
                'employee_id': 'EMP-002',
                'email': 'souvikkhaitan@gmail.com',
                'role': UserRole.HR,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000003',
                'employee_id': 'EMP-003',
                'email': 'aayush.sharma@dayflow.demo',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000004',
                'employee_id': 'EMP-004',
                'email': 'alex.morgan@dayflow.demo',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000005',
                'employee_id': 'EMP-005',
                'email': 'manas@dayflow.demo',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000006',
                'employee_id': 'EMP-006',
                'email': 'souvik@dayflow.demo',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000007',
                'employee_id': 'EMP-007',
                'email': 'chatterjeesaswata5@gmail.com',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000008',
                'employee_id': 'EMP-008',
                'email': 'sarah.connor@dayflow.demo',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000009',
                'employee_id': 'EMP-009',
                'email': 'john.doe@dayflow.demo',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000010',
                'employee_id': 'EMP-010',
                'email': 'admin@dayflow.internal',
                'role': UserRole.ADMIN,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000011',
                'employee_id': 'EMP-011',
                'email': 'hr@dayflow.internal',
                'role': UserRole.HR,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000012',
                'employee_id': 'EMP-012',
                'email': 'sarah.connor@dayflow.internal',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
            {
                'id': 'a0000000-0000-0000-0000-000000000013',
                'employee_id': 'EMP-013',
                'email': 'john.doe@dayflow.internal',
                'role': UserRole.EMPLOYEE,
                'is_email_verified': True,
                'is_active': True,
            },
        ]

        created_users = {}
        for u_data in users_data:
            existing = User.query.filter_by(email=u_data['email']).first()
            if not existing:
                u = User(
                    id=u_data['id'],
                    employee_id=u_data['employee_id'],
                    email=u_data['email'],
                    role=u_data['role'],
                    is_email_verified=u_data['is_email_verified'],
                    is_active=u_data['is_active']
                )
                u.set_password('Password123!')
                db.session.add(u)
                created_users[u_data['employee_id']] = u
            else:
                created_users[u_data['employee_id']] = existing

        db.session.flush()

        # 2. Employees
        employees_data = [
            {
                'id': 'b0000000-0000-0000-0000-000000000001',
                'user_id': created_users['EMP-001'].id,
                'employee_id': 'EMP-001',
                'first_name': 'Alexander',
                'last_name': 'Pierce',
                'email': 'admin@dayflow.demo',
                'phone': '+1-555-0101',
                'address': '100 Main HQ Blvd, Suite 500, New York, NY',
                'date_of_birth': date(1985, 4, 12),
                'joining_date': date(2020, 1, 15),
                'department': 'Executive Management',
                'designation': 'System Administrator',
                'profile_picture': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000002',
                'user_id': created_users['EMP-002'].id,
                'employee_id': 'EMP-002',
                'first_name': 'Meera',
                'last_name': 'Nair',
                'email': 'souvikkhaitan@gmail.com',
                'phone': '+91 98111 00000',
                'address': '240 Innovation Way, Austin, TX',
                'date_of_birth': date(1990, 8, 23),
                'joining_date': date(2021, 3, 1),
                'department': 'Human Resources',
                'designation': 'HR Lead & Administrator',
                'profile_picture': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000003',
                'user_id': created_users['EMP-003'].id,
                'employee_id': 'EMP-003',
                'first_name': 'Aayush',
                'last_name': 'Sharma',
                'email': 'aayush.sharma@dayflow.demo',
                'phone': '+91 98765 43210',
                'address': '123 Innovation Tech Park, Indiranagar, Bengaluru, KA 560038',
                'date_of_birth': date(1995, 2, 10),
                'joining_date': date(2026, 7, 1),
                'department': 'Engineering & Technology',
                'designation': 'Frontend Lead',
                'profile_picture': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000004',
                'user_id': created_users['EMP-004'].id,
                'employee_id': 'EMP-004',
                'first_name': 'Alex',
                'last_name': 'Morgan',
                'email': 'alex.morgan@dayflow.demo',
                'phone': '+1 (555) 234-5678',
                'address': '450 Silicon Avenue, San Francisco, CA 94107',
                'date_of_birth': date(1992, 5, 15),
                'joining_date': date(2026, 5, 15),
                'department': 'Product & Design',
                'designation': 'Senior UI/UX Specialist',
                'profile_picture': 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000005',
                'user_id': created_users['EMP-005'].id,
                'employee_id': 'EMP-005',
                'first_name': 'Manas',
                'last_name': 'Sunflower',
                'email': 'manas@dayflow.demo',
                'phone': '+91 98111 22334',
                'address': '78 Electronic City, Bengaluru, KA',
                'date_of_birth': date(1996, 6, 10),
                'joining_date': date(2026, 6, 10),
                'department': 'Frontend Engineering',
                'designation': 'UI Engineer',
                'profile_picture': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000006',
                'user_id': created_users['EMP-006'].id,
                'employee_id': 'EMP-006',
                'first_name': 'Souvik',
                'last_name': 'Backend',
                'email': 'souvik@dayflow.demo',
                'phone': '+91 97222 33445',
                'address': '12 Lake Road, Kolkata, WB',
                'date_of_birth': date(1994, 3, 12),
                'joining_date': date(2026, 6, 1),
                'department': 'Database Architecture',
                'designation': 'PostgreSQL Database Admin',
                'profile_picture': 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000007',
                'user_id': created_users['EMP-007'].id,
                'employee_id': 'EMP-007',
                'first_name': 'Saswata',
                'last_name': 'Flask',
                'email': 'chatterjeesaswata5@gmail.com',
                'phone': '+91 96333 44556',
                'address': '99 Salt Lake Sector V, Kolkata, WB',
                'date_of_birth': date(1995, 8, 20),
                'joining_date': date(2026, 6, 5),
                'department': 'Backend Engineering',
                'designation': 'Python Flask REST API Developer',
                'profile_picture': 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000008',
                'user_id': created_users['EMP-008'].id,
                'employee_id': 'EMP-008',
                'first_name': 'Sarah',
                'last_name': 'Connor',
                'email': 'sarah.connor@dayflow.demo',
                'phone': '+1-555-0103',
                'address': '742 Evergreen Terrace, Seattle, WA',
                'date_of_birth': date(1994, 11, 5),
                'joining_date': date(2022, 6, 15),
                'department': 'Engineering',
                'designation': 'Senior Full Stack Engineer',
                'profile_picture': 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000009',
                'user_id': created_users['EMP-009'].id,
                'employee_id': 'EMP-009',
                'first_name': 'John',
                'last_name': 'Doe',
                'email': 'john.doe@dayflow.demo',
                'phone': '+1-555-0104',
                'address': '89 West Cedar St, Boston, MA',
                'date_of_birth': date(1996, 2, 18),
                'joining_date': date(2023, 1, 10),
                'department': 'Product Design',
                'designation': 'UI/UX Designer',
                'profile_picture': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000010',
                'user_id': created_users['EMP-010'].id,
                'employee_id': 'EMP-010',
                'first_name': 'Alexander',
                'last_name': 'Pierce',
                'email': 'admin@dayflow.internal',
                'phone': '+1-555-0101',
                'address': '100 Main HQ Blvd, Suite 500, New York, NY',
                'date_of_birth': date(1985, 4, 12),
                'joining_date': date(2020, 1, 15),
                'department': 'Executive Management',
                'designation': 'System Administrator',
                'profile_picture': 'https://images.unsplash.com/photo-1534528741775-53994a69daeb'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000011',
                'user_id': created_users['EMP-011'].id,
                'employee_id': 'EMP-011',
                'first_name': 'Meera',
                'last_name': 'Nair',
                'email': 'hr@dayflow.internal',
                'phone': '+91 98111 00000',
                'address': '240 Innovation Way, Austin, TX',
                'date_of_birth': date(1990, 8, 23),
                'joining_date': date(2021, 3, 1),
                'department': 'Human Resources',
                'designation': 'HR Lead & Administrator',
                'profile_picture': 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000012',
                'user_id': created_users['EMP-012'].id,
                'employee_id': 'EMP-012',
                'first_name': 'Sarah',
                'last_name': 'Connor',
                'email': 'sarah.connor@dayflow.internal',
                'phone': '+1-555-0103',
                'address': '742 Evergreen Terrace, Seattle, WA',
                'date_of_birth': date(1994, 11, 5),
                'joining_date': date(2022, 6, 15),
                'department': 'Engineering',
                'designation': 'Senior Full Stack Engineer',
                'profile_picture': 'https://images.unsplash.com/photo-1494790108377-be9c29b29330'
            },
            {
                'id': 'b0000000-0000-0000-0000-000000000013',
                'user_id': created_users['EMP-013'].id,
                'employee_id': 'EMP-013',
                'first_name': 'John',
                'last_name': 'Doe',
                'email': 'john.doe@dayflow.internal',
                'phone': '+1-555-0104',
                'address': '89 West Cedar St, Boston, MA',
                'date_of_birth': date(1996, 2, 18),
                'joining_date': date(2023, 1, 10),
                'department': 'Product Design',
                'designation': 'UI/UX Designer',
                'profile_picture': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d'
            }
        ]

        created_employees = {}
        for emp_data in employees_data:
            existing = Employee.query.filter_by(email=emp_data['email']).first()
            if not existing:
                emp = Employee(**emp_data)
                db.session.add(emp)
                created_employees[emp_data['employee_id']] = emp
            else:
                created_employees[emp_data['employee_id']] = existing

        db.session.flush()

        # 3. Salary Structures
        salary_data = [
            {'id': 'c0000000-0000-0000-0000-000000000001', 'employee_id': created_employees['EMP-001'].id, 'basic_salary': 9000.00, 'allowances': 3000.00, 'deductions': 1500.00, 'effective_from': date(2020, 1, 15)},
            {'id': 'c0000000-0000-0000-0000-000000000002', 'employee_id': created_employees['EMP-002'].id, 'basic_salary': 6500.00, 'allowances': 2000.00, 'deductions': 900.00, 'effective_from': date(2021, 3, 1)},
            {'id': 'c0000000-0000-0000-0000-000000000003', 'employee_id': created_employees['EMP-003'].id, 'basic_salary': 7500.00, 'allowances': 2500.00, 'deductions': 1100.00, 'effective_from': date(2022, 6, 15)},
            {'id': 'c0000000-0000-0000-0000-000000000004', 'employee_id': created_employees['EMP-004'].id, 'basic_salary': 5500.00, 'allowances': 1500.00, 'deductions': 700.00, 'effective_from': date(2023, 1, 10)},
        ]
        for sal in salary_data:
            if not SalaryStructure.query.filter_by(employee_id=sal['employee_id']).first():
                db.session.add(SalaryStructure(**sal))

        # 4. Attendance
        attendance_data = [
            {'id': 'd0000000-0000-0000-0000-000000000001', 'employee_id': created_employees['EMP-003'].id, 'date': date(2026, 8, 20), 'check_in': datetime(2026, 8, 20, 9, 0), 'check_out': datetime(2026, 8, 20, 17, 30), 'status': AttendanceStatus.PRESENT, 'total_hours': 8.50},
            {'id': 'd0000000-0000-0000-0000-000000000002', 'employee_id': created_employees['EMP-003'].id, 'date': date(2026, 8, 21), 'check_in': datetime(2026, 8, 21, 9, 15), 'check_out': datetime(2026, 8, 21, 17, 45), 'status': AttendanceStatus.PRESENT, 'total_hours': 8.50},
            {'id': 'd0000000-0000-0000-0000-000000000003', 'employee_id': created_employees['EMP-004'].id, 'date': date(2026, 8, 20), 'check_in': datetime(2026, 8, 20, 9, 30), 'check_out': datetime(2026, 8, 20, 13, 30), 'status': AttendanceStatus.HALF_DAY, 'total_hours': 4.00},
            {'id': 'd0000000-0000-0000-0000-000000000004', 'employee_id': created_employees['EMP-004'].id, 'date': date(2026, 8, 21), 'check_in': datetime(2026, 8, 21, 9, 5), 'check_out': datetime(2026, 8, 21, 17, 5), 'status': AttendanceStatus.PRESENT, 'total_hours': 8.00},
        ]
        for att in attendance_data:
            if not Attendance.query.filter_by(employee_id=att['employee_id'], date=att['date']).first():
                db.session.add(Attendance(**att))

        # 5. Leave Requests
        leave_data = [
            {
                'id': 'e0000000-0000-0000-0000-000000000001',
                'employee_id': created_employees['EMP-003'].id,
                'leave_type': LeaveType.PAID,
                'start_date': date(2026, 9, 1),
                'end_date': date(2026, 9, 3),
                'days_count': 3,
                'reason': 'Family annual vacation',
                'status': LeaveStatus.APPROVED,
                'reviewed_by': created_employees['EMP-002'].id,
                'review_comment': 'Approved. Enjoy your time off!'
            },
            {
                'id': 'e0000000-0000-0000-0000-000000000002',
                'employee_id': created_employees['EMP-004'].id,
                'leave_type': LeaveType.SICK,
                'start_date': date(2026, 8, 25),
                'end_date': date(2026, 8, 26),
                'days_count': 2,
                'reason': 'Medical checkup and recovery',
                'status': LeaveStatus.PENDING,
                'reviewed_by': None,
                'review_comment': None
            }
        ]
        for lr in leave_data:
            if not LeaveRequest.query.filter_by(id=lr['id']).first():
                db.session.add(LeaveRequest(**lr))

        # 6. Payroll Records
        payroll_data = [
            {'id': 'f0000000-0000-0000-0000-000000000001', 'employee_id': created_employees['EMP-003'].id, 'month': 7, 'year': 2026, 'basic_salary': 7500.00, 'allowances': 2500.00, 'deductions': 1100.00, 'net_salary': 8900.00, 'status': PayrollStatus.PAID},
            {'id': 'f0000000-0000-0000-0000-000000000002', 'employee_id': created_employees['EMP-004'].id, 'month': 7, 'year': 2026, 'basic_salary': 5500.00, 'allowances': 1500.00, 'deductions': 700.00, 'net_salary': 6300.00, 'status': PayrollStatus.PAID},
        ]
        for pr in payroll_data:
            if not PayrollRecord.query.filter_by(employee_id=pr['employee_id'], month=pr['month'], year=pr['year']).first():
                db.session.add(PayrollRecord(**pr))

        # 7. Notifications
        notif_data = [
            {'id': '11000000-0000-0000-0000-000000000001', 'user_id': created_users['EMP-003'].id, 'title': 'Leave Request Approved', 'message': 'Your paid leave request for Sep 01 - Sep 03 was approved by Eleanor Vance.', 'type': 'LEAVE', 'is_read': False},
            {'id': '11000000-0000-0000-0000-000000000002', 'user_id': created_users['EMP-004'].id, 'title': 'Salary Disbursed', 'message': 'Your salary for July 2026 has been credited.', 'type': 'PAYROLL', 'is_read': True},
        ]
        for n in notif_data:
            if not Notification.query.filter_by(id=n['id']).first():
                db.session.add(Notification(**n))

        db.session.commit()
        logger.info("Database seeded successfully with initial data.")
        return True, "Database seeded successfully with initial data."
    except Exception as e:
        db.session.rollback()
        logger.error(f"Error seeding database: {str(e)}")
        return False, f"Error seeding database: {str(e)}"

def get_database_sync_summary():
    """
    Returns a comprehensive status summary of backend-database sync.
    """
    try:
        summary = {
            'users_count': User.query.count(),
            'employees_count': Employee.query.count(),
            'attendance_records_count': Attendance.query.count(),
            'leave_requests_count': LeaveRequest.query.count(),
            'salary_structures_count': SalaryStructure.query.count(),
            'payroll_records_count': PayrollRecord.query.count(),
            'documents_count': Document.query.count(),
            'notifications_count': Notification.query.count(),
            'synced_at': datetime.utcnow().isoformat()
        }
        return True, summary
    except Exception as e:
        return False, str(e)
