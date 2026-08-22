from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError
from backend.app.common.responses import success_response, error_response
from backend.app.common.decorators import get_current_user, hr_or_admin_required, admin_required
from backend.app.schemas.employee_schemas import (
    employee_query_schema, employee_create_schema, employee_update_schema
)
from backend.app.services.employee_service import (
    get_all_employees, get_employee_detail, create_employee_by_hr,
    update_employee_profile, deactivate_employee
)
from backend.app.models import UserRole

employee_bp = Blueprint('employees', __name__)

@employee_bp.route('', methods=['GET'])
@hr_or_admin_required
def list_employees():
    """List employees with pagination, search, and department filter (HR/Admin)."""
    try:
        query_params = employee_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_all_employees(
        page=query_params['page'],
        per_page=query_params['per_page'],
        search=query_params.get('search'),
        department=query_params.get('department'),
        designation=query_params.get('designation')
    )

    if success:
        return success_response(data=result, message="Employees fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_EMPLOYEES_FAILED", status_code=status_code)


@employee_bp.route('', methods=['POST'])
@hr_or_admin_required
def create_employee():
    """Create a new employee and user account (HR/Admin)."""
    json_data = request.get_json(silent=True) or {}
    try:
        data = employee_create_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = create_employee_by_hr(data)
    if success:
        return success_response(data=result, message="Employee created successfully", status_code=status_code)
    else:
        return error_response(message=result, code="CREATE_EMPLOYEE_FAILED", status_code=status_code)


@employee_bp.route('/<identifier>', methods=['GET'])
@jwt_required()
def get_employee(identifier):
    """Get employee details by ID or employee_id string."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    # Check permissions: self or HR/Admin
    role_val = current_user.role.value if isinstance(current_user.role, UserRole) else str(current_user.role)
    is_hr_or_admin = role_val in [UserRole.ADMIN.value, UserRole.HR.value]

    # If identifier is 'me', resolve to current user's employee ID
    if identifier.lower() == 'me' or (current_user.employee and current_user.employee.employee_id == identifier):
        if current_user.employee:
            identifier = current_user.employee.employee_id
    elif not is_hr_or_admin:
        return error_response(message="Access denied. You can only view your own employee details.", code="FORBIDDEN", status_code=403)

    success, result, status_code = get_employee_detail(identifier)
    if success:
        return success_response(data=result, message="Employee profile fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="GET_EMPLOYEE_FAILED", status_code=status_code)


@employee_bp.route('/<identifier>', methods=['PUT', 'PATCH'])
@jwt_required()
def update_employee(identifier):
    """Update employee details with role-based field permissions."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    json_data = request.get_json(silent=True) or {}
    try:
        data = employee_update_schema.load(json_data, partial=True)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    # Resolve 'me' identifier
    if identifier.lower() == 'me' and current_user.employee:
        identifier = current_user.employee.employee_id

    success, result, status_code = update_employee_profile(identifier, data, current_user)
    if success:
        return success_response(data=result, message="Employee updated successfully", status_code=status_code)
    else:
        return error_response(message=result, code="UPDATE_EMPLOYEE_FAILED", status_code=status_code)


@employee_bp.route('/<identifier>', methods=['DELETE'])
@admin_required
def delete_employee(identifier):
    """Deactivate an employee account (Admin only)."""
    success, result, status_code = deactivate_employee(identifier)
    if success:
        return success_response(message=result, status_code=status_code)
    else:
        return error_response(message=result, code="DEACTIVATE_EMPLOYEE_FAILED", status_code=status_code)
