import logging
from flask_jwt_extended import create_access_token
from backend.app.extensions import db
from backend.app.models import User, Employee, UserRole, SalaryStructure

logger = logging.getLogger(__name__)

def register_user(data):
    """
    Registers a new user and creates their linked employee profile atomically.
    """
    try:
        email = data['email'].strip().lower()
        employee_id = data['employee_id'].strip()

        # Check existing user
        if User.query.filter_by(email=email).first():
            return False, "An account with this email address already exists.", 409

        if User.query.filter_by(employee_id=employee_id).first():
            return False, "An account with this Employee ID already exists.", 409

        role_str = data.get('role', UserRole.EMPLOYEE.value).upper()
        try:
            user_role = UserRole(role_str)
        except ValueError:
            user_role = UserRole.EMPLOYEE

        # 1. Create User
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

        # 2. Create Linked Employee Profile
        employee = Employee(
            user_id=user.id,
            employee_id=user.employee_id,
            first_name=data['first_name'].strip(),
            last_name=data['last_name'].strip(),
            email=user.email,
            phone=data.get('phone'),
            department=data.get('department'),
            designation=data.get('designation')
        )
        db.session.add(employee)
        db.session.flush()

        # 3. Create Default Salary Structure
        salary_struct = SalaryStructure(
            employee_id=employee.id,
            basic_salary=0.00,
            allowances=0.00,
            deductions=0.00
        )
        db.session.add(salary_struct)

        db.session.commit()

        # Generate JWT Token
        additional_claims = {
            'role': user.role.value if isinstance(user.role, UserRole) else str(user.role),
            'employee_id': user.employee_id
        }
        access_token = create_access_token(identity=user.id, additional_claims=additional_claims)

        user_data = user.to_dict()
        user_data['employee'] = employee.to_dict()

        return True, {
            'access_token': access_token,
            'user': user_data
        }, 201

    except Exception as e:
        db.session.rollback()
        logger.error(f"Registration error: {str(e)}", exc_info=True)
        return False, f"Failed to register user: {str(e)}", 500


def login_user(identifier, password):
    """
    Authenticates a user via Email or Employee ID and issues JWT token.
    """
    try:
        identifier = identifier.strip()
        # Find by email or employee_id
        user = User.query.filter(
            (User.email == identifier.lower()) | (User.employee_id == identifier)
        ).first()

        if not user:
            return False, "Invalid email/employee ID or password.", 401

        if not user.is_active:
            return False, "Account has been deactivated. Please contact HR/Admin.", 403

        if not user.check_password(password):
            return False, "Invalid email/employee ID or password.", 401

        # Generate JWT Token
        additional_claims = {
            'role': user.role.value if isinstance(user.role, UserRole) else str(user.role),
            'employee_id': user.employee_id
        }
        access_token = create_access_token(identity=user.id, additional_claims=additional_claims)

        user_dict = user.to_dict()
        if user.employee:
            user_dict['employee'] = user.employee.to_dict()

        return True, {
            'access_token': access_token,
            'user': user_dict
        }, 200

    except Exception as e:
        logger.error(f"Login error: {str(e)}", exc_info=True)
        return False, f"Authentication failed: {str(e)}", 500


def get_current_user_profile(user_id):
    """
    Retrieves full user and employee profile for the authenticated user.
    """
    user = User.query.filter_by(id=user_id).first()
    if not user:
        return False, "User not found.", 404

    user_dict = user.to_dict()
    if user.employee:
        user_dict['employee'] = user.employee.to_dict()

    return True, user_dict, 200


def change_password(user_id, old_password, new_password):
    """
    Updates password for authenticated user.
    """
    try:
        user = User.query.filter_by(id=user_id).first()
        if not user:
            return False, "User not found.", 404

        if not user.check_password(old_password):
            return False, "Current password is incorrect.", 400

        user.set_password(new_password)
        db.session.commit()
        return True, "Password updated successfully.", 200
    except Exception as e:
        db.session.rollback()
        logger.error(f"Change password error: {str(e)}", exc_info=True)
        return False, f"Failed to change password: {str(e)}", 500
