import pytest
from datetime import date, datetime
from backend.app.models import (
    User, Employee, Attendance, LeaveRequest, SalaryStructure, PayrollRecord, Document, Notification,
    UserRole, AttendanceStatus, LeaveType, LeaveStatus, PayrollStatus
)
from backend.app.extensions import db

def test_user_creation_and_hashing(app):
    with app.app_context():
        user = User(
            employee_id="TEST-EMP-001",
            email="test@dayflow.internal",
            role=UserRole.EMPLOYEE
        )
        user.set_password("Secret123!")
        db.session.add(user)
        db.session.commit()

        fetched = User.query.filter_by(email="test@dayflow.internal").first()
        assert fetched is not None
        assert fetched.check_password("Secret123!") is True
        assert fetched.check_password("WrongPassword") is False
        assert fetched.role == UserRole.EMPLOYEE

        u_dict = fetched.to_dict()
        assert u_dict['email'] == "test@dayflow.internal"
        assert u_dict['role'] == "EMPLOYEE"

def test_employee_and_relationships(app):
    with app.app_context():
        user = User(
            employee_id="TEST-EMP-002",
            email="jane.doe@dayflow.internal",
            role=UserRole.HR
        )
        user.set_password("Secret123!")
        db.session.add(user)
        db.session.commit()

        emp = Employee(
            user_id=user.id,
            employee_id=user.employee_id,
            first_name="Jane",
            last_name="Doe",
            email=user.email,
            department="Human Resources",
            designation="HR Manager"
        )
        db.session.add(emp)
        db.session.commit()

        fetched_emp = Employee.query.filter_by(employee_id="TEST-EMP-002").first()
        assert fetched_emp is not None
        assert fetched_emp.full_name == "Jane Doe"
        assert fetched_emp.user.email == "jane.doe@dayflow.internal"

def test_attendance_calculation(app):
    with app.app_context():
        user = User(employee_id="TEST-EMP-003", email="att@dayflow.internal")
        user.set_password("Secret123!")
        db.session.add(user)
        db.session.commit()

        emp = Employee(
            user_id=user.id,
            employee_id=user.employee_id,
            first_name="Att",
            last_name="User",
            email=user.email
        )
        db.session.add(emp)
        db.session.commit()

        check_in = datetime(2026, 8, 22, 9, 0, 0)
        check_out = datetime(2026, 8, 22, 17, 30, 0)
        att = Attendance(
            employee_id=emp.id,
            date=date(2026, 8, 22),
            check_in=check_in,
            check_out=check_out,
            status=AttendanceStatus.PRESENT
        )
        hours = att.calculate_hours()
        db.session.add(att)
        db.session.commit()

        assert float(hours) == 8.5
        fetched_att = Attendance.query.filter_by(employee_id=emp.id).first()
        assert float(fetched_att.total_hours) == 8.5

def test_leave_request_and_days_calc(app):
    with app.app_context():
        user = User(employee_id="TEST-EMP-004", email="leave@dayflow.internal")
        user.set_password("Secret123!")
        db.session.add(user)
        db.session.commit()

        emp = Employee(user_id=user.id, employee_id=user.employee_id, first_name="Leave", last_name="User", email=user.email)
        db.session.add(emp)
        db.session.commit()

        leave = LeaveRequest(
            employee_id=emp.id,
            leave_type=LeaveType.PAID,
            start_date=date(2026, 9, 1),
            end_date=date(2026, 9, 5),
            reason="Vacation"
        )
        days = leave.calculate_days()
        db.session.add(leave)
        db.session.commit()

        assert days == 5
        assert leave.status == LeaveStatus.PENDING

def test_salary_structure_properties(app):
    with app.app_context():
        user = User(employee_id="TEST-EMP-005", email="sal@dayflow.internal")
        user.set_password("Secret123!")
        db.session.add(user)
        db.session.commit()

        emp = Employee(user_id=user.id, employee_id=user.employee_id, first_name="Sal", last_name="User", email=user.email)
        db.session.add(emp)
        db.session.commit()

        sal = SalaryStructure(
            employee_id=emp.id,
            basic_salary=5000.00,
            allowances=1200.00,
            deductions=400.00
        )
        db.session.add(sal)
        db.session.commit()

        assert sal.gross_salary == 6200.00
        assert sal.net_salary == 5800.00

def test_payroll_record(app):
    with app.app_context():
        user = User(employee_id="TEST-EMP-006", email="pay@dayflow.internal")
        user.set_password("Secret123!")
        db.session.add(user)
        db.session.commit()

        emp = Employee(user_id=user.id, employee_id=user.employee_id, first_name="Pay", last_name="User", email=user.email)
        db.session.add(emp)
        db.session.commit()

        rec = PayrollRecord(
            employee_id=emp.id,
            month=8,
            year=2026,
            basic_salary=5000.00,
            allowances=1000.00,
            deductions=500.00,
            net_salary=5500.00,
            status=PayrollStatus.PROCESSED
        )
        db.session.add(rec)
        db.session.commit()

        fetched = PayrollRecord.query.filter_by(employee_id=emp.id, month=8, year=2026).first()
        assert fetched is not None
        assert fetched.status == PayrollStatus.PROCESSED
