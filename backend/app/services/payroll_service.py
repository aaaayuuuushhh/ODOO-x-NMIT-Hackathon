import logging
from calendar import month_name
from sqlalchemy import or_
from backend.app.extensions import db
from backend.app.models import (
    User, Employee, SalaryStructure, PayrollRecord, Notification, PayrollStatus, UserRole
)

logger = logging.getLogger(__name__)

def _get_status_str(val):
    if val is None:
        return ""
    return val.value if isinstance(val, PayrollStatus) else str(val)

def find_employee(identifier):
    """Finds Employee by UUID primary key or employee_id string."""
    return Employee.query.filter(
        (Employee.id == identifier) | (Employee.employee_id == identifier)
    ).first()


def get_salary_structure(emp_identifier):
    """
    Fetches salary structure for target employee.
    """
    emp = find_employee(emp_identifier)
    if not emp:
        return False, "Employee not found.", 404

    struct = emp.salary_structure
    if not struct:
        # Default empty structure
        return True, {
            'employee_id': emp.id,
            'employee_code': emp.employee_id,
            'employee_name': emp.full_name,
            'basic_salary': 0.0,
            'allowances': 0.0,
            'deductions': 0.0,
            'net_salary': 0.0,
            'effective_from': None
        }, 200

    data = struct.to_dict()
    data['employee_code'] = emp.employee_id
    data['employee_name'] = emp.full_name
    return True, data, 200


def update_salary_structure(emp_identifier, data):
    """
    Updates or initializes salary structure for an employee (HR/Admin).
    """
    try:
        emp = find_employee(emp_identifier)
        if not emp:
            return False, "Employee not found.", 404

        struct = emp.salary_structure
        basic = float(data.get('basic_salary', struct.basic_salary if struct else 0.0))
        allowances = float(data.get('allowances', struct.allowances if struct else 0.0))
        deductions = float(data.get('deductions', struct.deductions if struct else 0.0))
        effective_from = data.get('effective_from', struct.effective_from if struct else None)

        if not struct:
            struct = SalaryStructure(
                employee_id=emp.id,
                basic_salary=basic,
                allowances=allowances,
                deductions=deductions,
                effective_from=effective_from
            )
            db.session.add(struct)
        else:
            struct.basic_salary = basic
            struct.allowances = allowances
            struct.deductions = deductions
            if effective_from:
                struct.effective_from = effective_from

        db.session.commit()

        res_data = struct.to_dict()
        res_data['employee_code'] = emp.employee_id
        res_data['employee_name'] = emp.full_name
        return True, res_data, 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error updating salary structure for {emp_identifier}: {str(e)}", exc_info=True)
        return False, f"Failed to update salary structure: {str(e)}", 500


def generate_monthly_payroll(month, year, department=None):
    """
    Processes monthly payroll for active employees.
    """
    try:
        query = Employee.query.join(User, Employee.user_id == User.id).filter(User.is_active == True)
        if department:
            query = query.filter(Employee.department.ilike(f"%{department.strip()}%"))

        active_employees = query.all()
        if not active_employees:
            return False, "No active employees found matching the criteria.", 404

        processed_count = 0
        total_payout_sum = 0.0
        m_name = month_name[month]

        for emp in active_employees:
            struct = emp.salary_structure
            basic = float(struct.basic_salary) if struct else 0.0
            allowances = float(struct.allowances) if struct else 0.0
            deductions = float(struct.deductions) if struct else 0.0
            net_salary = max(0.0, basic + allowances - deductions)

            existing_pr = PayrollRecord.query.filter_by(
                employee_id=emp.id,
                month=month,
                year=year
            ).first()

            if not existing_pr:
                pr = PayrollRecord(
                    employee_id=emp.id,
                    month=month,
                    year=year,
                    basic_salary=basic,
                    allowances=allowances,
                    deductions=deductions,
                    net_salary=net_salary,
                    status=PayrollStatus.PROCESSED
                )
                db.session.add(pr)
            else:
                existing_pr.basic_salary = basic
                existing_pr.allowances = allowances
                existing_pr.deductions = deductions
                existing_pr.net_salary = net_salary
                existing_pr.status = PayrollStatus.PROCESSED

            processed_count += 1
            total_payout_sum += net_salary

            # Notify Employee
            if emp.user_id:
                notif = Notification(
                    user_id=emp.user_id,
                    title="Payslip Processed",
                    message=f"Your payslip for {m_name} {year} (${net_salary:,.2f}) has been processed.",
                    type="PAYROLL"
                )
                db.session.add(notif)

        db.session.commit()

        summary = {
            'month': month,
            'month_name': m_name,
            'year': year,
            'employees_processed': processed_count,
            'total_payout': round(total_payout_sum, 2)
        }
        return True, summary, 201

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error generating payroll for {month}/{year}: {str(e)}", exc_info=True)
        return False, f"Failed to generate payroll: {str(e)}", 500


def get_user_payslips(user, year=None, month=None, page=1, per_page=20):
    """
    Fetches payslips for authenticated employee.
    """
    try:
        if not user.employee:
            return False, "No employee profile linked to user account.", 400

        query = PayrollRecord.query.filter_by(employee_id=user.employee.id)

        if year:
            query = query.filter_by(year=year)
        if month:
            query = query.filter_by(month=month)

        pagination = query.order_by(PayrollRecord.year.desc(), PayrollRecord.month.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        records = [pr.to_dict() for pr in pagination.items]

        return True, {
            'payslips': records,
            'page': pagination.page,
            'pages': pagination.pages,
            'total': pagination.total,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching payslips for user {user.id}: {str(e)}", exc_info=True)
        return False, f"Failed to fetch payslips: {str(e)}", 500


def get_company_payroll_records(month=None, year=None, department=None, status=None, page=1, per_page=20):
    """
    Company-wide payroll overview for HR / Admin.
    """
    try:
        query = PayrollRecord.query.join(Employee, PayrollRecord.employee_id == Employee.id)

        if month:
            query = query.filter(PayrollRecord.month == month)
        if year:
            query = query.filter(PayrollRecord.year == year)
        if department:
            query = query.filter(Employee.department.ilike(f"%{department.strip()}%"))
        if status:
            try:
                status_enum = PayrollStatus(status.upper())
                query = query.filter(PayrollRecord.status == status_enum)
            except ValueError:
                pass

        pagination = query.order_by(PayrollRecord.year.desc(), PayrollRecord.month.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        items = []
        for pr in pagination.items:
            pr_dict = pr.to_dict()
            if pr.employee:
                pr_dict['employee_name'] = pr.employee.full_name
                pr_dict['employee_code'] = pr.employee.employee_id
                pr_dict['department'] = pr.employee.department
            items.append(pr_dict)

        all_matching = query.all()
        total_payout = sum(float(r.net_salary or 0.0) for r in all_matching)

        return True, {
            'records': items,
            'summary': {
                'total_records': len(all_matching),
                'total_net_payout': round(total_payout, 2)
            },
            'page': pagination.page,
            'pages': pagination.pages,
            'total': pagination.total,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching company payroll records: {str(e)}", exc_info=True)
        return False, f"Failed to fetch company payroll records: {str(e)}", 500


def disburse_payroll_record(payroll_id):
    """
    Marks a payroll record as PAID (Admin action).
    """
    try:
        pr = PayrollRecord.query.filter_by(id=payroll_id).first()
        if not pr:
            return False, "Payroll record not found.", 404

        pr.status = PayrollStatus.PAID

        # Notify Employee
        if pr.employee and pr.employee.user_id:
            m_name = month_name[pr.month]
            notif = Notification(
                user_id=pr.employee.user_id,
                title="Salary Disbursed",
                message=f"Your salary of ${pr.net_salary:,.2f} for {m_name} {pr.year} has been disbursed.",
                type="PAYROLL"
            )
            db.session.add(notif)

        db.session.commit()

        res_data = pr.to_dict()
        if pr.employee:
            res_data['employee_name'] = pr.employee.full_name
        return True, res_data, 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error disbursing payroll {payroll_id}: {str(e)}", exc_info=True)
        return False, f"Failed to disburse payroll: {str(e)}", 500
