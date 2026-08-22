from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from marshmallow import ValidationError
from backend.app.common.responses import success_response, error_response
from backend.app.common.decorators import get_current_user, hr_or_admin_required, admin_required
from backend.app.schemas.payroll_schemas import (
    salary_structure_schema, generate_payroll_schema, payroll_query_schema
)
from backend.app.services.payroll_service import (
    get_salary_structure, update_salary_structure, generate_monthly_payroll,
    get_user_payslips, get_company_payroll_records, disburse_payroll_record
)
from backend.app.models import UserRole

payroll_bp = Blueprint('payroll', __name__)

@payroll_bp.route('/salary-structure/<identifier>', methods=['GET'])
@jwt_required()
def get_structure(identifier):
    """Fetch employee salary structure."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    role_val = current_user.role.value if isinstance(current_user.role, UserRole) else str(current_user.role)
    is_hr_or_admin = role_val in [UserRole.ADMIN.value, UserRole.HR.value]

    if identifier.lower() == 'me' or (current_user.employee and current_user.employee.employee_id == identifier):
        if current_user.employee:
            identifier = current_user.employee.employee_id
    elif not is_hr_or_admin:
        return error_response(message="Access denied. You can only view your own salary structure.", code="FORBIDDEN", status_code=403)

    success, result, status_code = get_salary_structure(identifier)
    if success:
        return success_response(data=result, message="Salary structure fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="GET_SALARY_STRUCTURE_FAILED", status_code=status_code)


@payroll_bp.route('/salary-structure/<identifier>', methods=['PUT'])
@hr_or_admin_required
def update_structure(identifier):
    """Update or initialize employee salary structure (HR/Admin)."""
    json_data = request.get_json(silent=True) or {}
    try:
        data = salary_structure_schema.load(json_data, partial=True)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = update_salary_structure(identifier, data)
    if success:
        return success_response(data=result, message="Salary structure updated successfully", status_code=status_code)
    else:
        return error_response(message=result, code="UPDATE_SALARY_STRUCTURE_FAILED", status_code=status_code)


@payroll_bp.route('/generate', methods=['POST'])
@hr_or_admin_required
def generate_payroll():
    """Generate monthly payroll for active employees (HR/Admin)."""
    json_data = request.get_json(silent=True) or {}
    try:
        data = generate_payroll_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = generate_monthly_payroll(
        month=data['month'],
        year=data['year'],
        department=data.get('department')
    )

    if success:
        return success_response(data=result, message="Monthly payroll processed successfully", status_code=status_code)
    else:
        return error_response(message=result, code="GENERATE_PAYROLL_FAILED", status_code=status_code)


@payroll_bp.route('/my-slips', methods=['GET'])
@jwt_required()
def get_my_slips():
    """Fetch payslips for logged-in employee."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    try:
        query_params = payroll_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_user_payslips(
        user=current_user,
        year=query_params.get('year'),
        month=query_params.get('month'),
        page=query_params['page'],
        per_page=query_params['per_page']
    )

    if success:
        return success_response(data=result, message="Payslips fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_PAYSLIPS_FAILED", status_code=status_code)


@payroll_bp.route('/records', methods=['GET'])
@hr_or_admin_required
def get_records():
    """Company-wide payroll records and summary (HR/Admin)."""
    try:
        query_params = payroll_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_company_payroll_records(
        month=query_params.get('month'),
        year=query_params.get('year'),
        department=query_params.get('department'),
        status=query_params.get('status'),
        page=query_params['page'],
        per_page=query_params['per_page']
    )

    if success:
        return success_response(data=result, message="Company payroll records fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_PAYROLL_RECORDS_FAILED", status_code=status_code)


@payroll_bp.route('/<payroll_id>/disburse', methods=['POST'])
@admin_required
def disburse_payroll(payroll_id):
    """Mark payroll record as PAID (Admin only)."""
    success, result, status_code = disburse_payroll_record(payroll_id)
    if success:
        return success_response(data=result, message="Payroll marked as disbursed", status_code=status_code)
    else:
        return error_response(message=result, code="DISBURSE_PAYROLL_FAILED", status_code=status_code)
