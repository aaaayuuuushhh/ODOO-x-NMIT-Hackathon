from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from marshmallow import ValidationError
from backend.app.common.responses import success_response, error_response
from backend.app.common.decorators import get_current_user, hr_or_admin_required
from backend.app.schemas.attendance_schemas import attendance_query_schema, manual_attendance_schema
from backend.app.services.attendance_service import (
    check_in_user, check_out_user, get_user_attendance_history,
    get_all_attendance_records, manual_mark_attendance
)

attendance_bp = Blueprint('attendance', __name__)

@attendance_bp.route('/check-in', methods=['POST'])
@jwt_required()
def check_in():
    """Employee check-in for current workday."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    success, result, status_code = check_in_user(current_user)
    if success:
        return success_response(data=result, message="Check-in successful", status_code=status_code)
    else:
        return error_response(message=result, code="CHECKIN_FAILED", status_code=status_code)


@attendance_bp.route('/check-out', methods=['POST'])
@jwt_required()
def check_out():
    """Employee check-out for current workday."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    success, result, status_code = check_out_user(current_user)
    if success:
        return success_response(data=result, message="Check-out successful", status_code=status_code)
    else:
        return error_response(message=result, code="CHECKOUT_FAILED", status_code=status_code)


@attendance_bp.route('/my-records', methods=['GET'])
@jwt_required()
def get_my_records():
    """Fetch attendance history and statistics for logged-in employee."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    try:
        query_params = attendance_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_user_attendance_history(
        user=current_user,
        start_date=query_params.get('start_date'),
        end_date=query_params.get('end_date'),
        month=query_params.get('month'),
        year=query_params.get('year'),
        page=query_params['page'],
        per_page=query_params['per_page']
    )

    if success:
        return success_response(data=result, message="Attendance history fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_ATTENDANCE_FAILED", status_code=status_code)


@attendance_bp.route('/all', methods=['GET'])
@hr_or_admin_required
def get_all_records():
    """Company-wide attendance logs and search (HR/Admin)."""
    try:
        query_params = attendance_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_all_attendance_records(
        page=query_params['page'],
        per_page=query_params['per_page'],
        date_val=query_params.get('start_date'), # Using start_date as exact date if supplied
        employee_id=query_params.get('employee_id'),
        department=query_params.get('department'),
        status=query_params.get('status')
    )

    if success:
        return success_response(data=result, message="Company attendance records fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_ALL_ATTENDANCE_FAILED", status_code=status_code)


@attendance_bp.route('/mark', methods=['POST'])
@hr_or_admin_required
def mark_attendance_manual():
    """Manually add or override employee attendance record (HR/Admin)."""
    current_user = get_current_user()
    json_data = request.get_json(silent=True) or {}
    try:
        data = manual_attendance_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = manual_mark_attendance(data, current_user)
    if success:
        return success_response(data=result, message="Attendance marked successfully", status_code=status_code)
    else:
        return error_response(message=result, code="MANUAL_MARK_FAILED", status_code=status_code)
