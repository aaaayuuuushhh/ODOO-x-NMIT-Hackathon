import logging
from sqlalchemy import or_
from backend.app.extensions import db
from backend.app.models import User, Employee, UserRole, SalaryStructure

logger = logging.getLogger(__name__)

def find_employee(identifier):
    """Finds an Employee by UUID primary key or employee_id string."""
    return Employee.query.filter(
        (Employee.id == identifier) | (Employee.employee_id == identifier)
    ).first()

def get_all_employees(page=1, per_page=10, search=None, department=None, designation=None):
    """
    Fetches paginated list of employees with optional search and department filters.
    """
    try:
        query = Employee.query.join(User, Employee.user_id == User.id)

        if search:
            search_term = f"%{search.strip()}%"
            query = query.filter(
                or_(
                    Employee.first_name.ilike(search_term),
                    Employee.last_name.ilike(search_term),
                    Employee.email.ilike(search_term),
                    Employee.employee_id.ilike(search_term),
                    Employee.department.ilike(search_term)
                )
            )

        if department:
            query = query.filter(Employee.department.ilike(f"%{department.strip()}%"))

        if designation:
            query = query.filter(Employee.designation.ilike(f"%{designation.strip()}%"))

        pagination = query.order_by(Employee.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        items = []
        for emp in pagination.items:
            emp_dict = emp.to_dict()
            if emp.user:
                emp_dict['role'] = emp.user.role.value if isinstance(emp.user.role, UserRole) else str(emp.user.role)
                emp_dict['is_active'] = emp.user.is_active
            items.append(emp_dict)

        return True, {
            'employees': items,
            'total': pagination.total,
            'page': pagination.page,
            'pages': pagination.pages,
            'per_page': pagination.per_page,
            'has_next': pagination.has_next,
            'has_prev': pagination.has_prev
        }, 200

    except Exception as e:
        logger.error(f"Error fetching employees: {str(e)}", exc_info=True)
        return False, f"Failed to fetch employees: {str(e)}", 500


def get_employee_detail(identifier):
    """
    Fetches comprehensive details for a single employee.
    """
    emp = find_employee(identifier)
    if not emp:
        return False, "Employee not found.", 404

    data = emp.to_dict()
    if emp.user:
        data['role'] = emp.user.role.value if isinstance(emp.user.role, UserRole) else str(emp.user.role)
        data['is_active'] = emp.user.is_active
        data['is_email_verified'] = emp.user.is_email_verified

    if emp.salary_structure:
        data['salary_structure'] = emp.salary_structure.to_dict()

    return True, data, 200


def create_employee_by_hr(data):
    """
    Creates a new Employee and linked User account (HR / Admin action).
    """
    try:
        email = data['email'].strip().lower()
        employee_id = data['employee_id'].strip()

        if User.query.filter_by(email=email).first():
            return False, "An account with this email address already exists.", 409

        if User.query.filter_by(employee_id=employee_id).first():
            return False, "An account with this Employee ID already exists.", 409

        role_str = data.get('role', UserRole.EMPLOYEE.value).upper()
        try:
            user_role = UserRole(role_str)
        except ValueError:
            user_role = UserRole.EMPLOYEE

        # Create User
        user = User(
            employee_id=employee_id,
            email=email,
            role=user_role,
            is_email_verified=True,
            is_active=True
        )
        user.set_password(data['password'])
        db.session.add(user)
        db.session.flush()

        # Create Employee
        employee = Employee(
            user_id=user.id,
            employee_id=user.employee_id,
            first_name=data['first_name'].strip(),
            last_name=data['last_name'].strip(),
            email=user.email,
            phone=data.get('phone'),
            address=data.get('address'),
            date_of_birth=data.get('date_of_birth'),
            joining_date=data.get('joining_date'),
            department=data.get('department'),
            designation=data.get('designation'),
            profile_picture=data.get('profile_picture')
        )
        db.session.add(employee)
        db.session.flush()

        # Default Salary Structure
        salary_struct = SalaryStructure(
            employee_id=employee.id,
            basic_salary=0.00,
            allowances=0.00,
            deductions=0.00
        )
        db.session.add(salary_struct)
        db.session.commit()

        result = employee.to_dict()
        result['role'] = user.role.value if isinstance(user.role, UserRole) else str(user.role)
        result['is_active'] = user.is_active

        return True, result, 201

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error creating employee: {str(e)}", exc_info=True)
        return False, f"Failed to create employee: {str(e)}", 500


def update_employee_profile(identifier, data, requester_user):
    """
    Updates an employee profile with role-based field restrictions.
    """
    try:
        emp = find_employee(identifier)
        if not emp:
            return False, "Employee not found.", 404

        requester_role_val = requester_user.role.value if isinstance(requester_user.role, UserRole) else str(requester_user.role)
        is_hr_or_admin = requester_role_val in [UserRole.ADMIN.value, UserRole.HR.value]
        is_self = requester_user.id == emp.user_id

        if not is_hr_or_admin and not is_self:
            return False, "Access denied. You can only update your own employee profile.", 403

        # Self can update phone, address, profile_picture
        if 'phone' in data:
            emp.phone = data['phone']
        if 'address' in data:
            emp.address = data['address']
        if 'profile_picture' in data:
            emp.profile_picture = data['profile_picture']

        # HR/Admin can update privileged fields
        if is_hr_or_admin:
            if 'first_name' in data:
                emp.first_name = data['first_name'].strip()
            if 'last_name' in data:
                emp.last_name = data['last_name'].strip()
            if 'date_of_birth' in data:
                emp.date_of_birth = data['date_of_birth']
            if 'joining_date' in data:
                emp.joining_date = data['joining_date']
            if 'department' in data:
                emp.department = data['department']
            if 'designation' in data:
                emp.designation = data['designation']

            if emp.user:
                if 'is_active' in data:
                    emp.user.is_active = data['is_active']
                if 'role' in data:
                    try:
                        emp.user.role = UserRole(data['role'].upper())
                    except ValueError:
                        pass

        db.session.commit()

        result = emp.to_dict()
        if emp.user:
            result['role'] = emp.user.role.value if isinstance(emp.user.role, UserRole) else str(emp.user.role)
            result['is_active'] = emp.user.is_active

        return True, result, 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error updating employee {identifier}: {str(e)}", exc_info=True)
        return False, f"Failed to update employee: {str(e)}", 500


def deactivate_employee(identifier):
    """
    Deactivates an employee account (soft delete).
    """
    try:
        emp = find_employee(identifier)
        if not emp:
            return False, "Employee not found.", 404

        if emp.user:
            emp.user.is_active = False
            db.session.commit()
            return True, f"Employee {emp.employee_id} ({emp.full_name}) has been deactivated.", 200
        else:
            return False, "No associated user account found for employee.", 400

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error deactivating employee {identifier}: {str(e)}", exc_info=True)
        return False, f"Failed to deactivate employee: {str(e)}", 500
