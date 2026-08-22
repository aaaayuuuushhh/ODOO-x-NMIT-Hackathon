from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from marshmallow import ValidationError
from backend.app.common.responses import success_response, error_response
from backend.app.common.decorators import get_current_user, hr_or_admin_required
from backend.app.schemas.leave_schemas import leave_apply_schema, leave_review_schema, leave_query_schema
from backend.app.services.leave_service import (
    apply_for_leave, get_user_leave_requests, get_all_leave_requests,
    review_leave_request, cancel_leave_request
)

leave_bp = Blueprint('leave', __name__)

@leave_bp.route('/apply', methods=['POST'])
@jwt_required()
def apply_leave():
    """Submit a new leave request."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    json_data = request.get_json(silent=True) or {}
    try:
        data = leave_apply_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = apply_for_leave(current_user, data)
    if success:
        return success_response(data=result, message="Leave request submitted successfully", status_code=status_code)
    else:
        return error_response(message=result, code="LEAVE_APPLY_FAILED", status_code=status_code)


@leave_bp.route('/my-requests', methods=['GET'])
@jwt_required()
def get_my_leave_requests():
    """Fetch leave application history for logged-in employee."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    try:
        query_params = leave_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_user_leave_requests(
        user=current_user,
        status=query_params.get('status'),
        leave_type=query_params.get('leave_type'),
        page=query_params['page'],
        per_page=query_params['per_page']
    )

    if success:
        return success_response(data=result, message="Leave requests fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_LEAVE_FAILED", status_code=status_code)


@leave_bp.route('/requests', methods=['GET'])
@hr_or_admin_required
def get_all_requests():
    """Company-wide leave requests list (HR/Admin)."""
    try:
        query_params = leave_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_all_leave_requests(
        page=query_params['page'],
        per_page=query_params['per_page'],
        status=query_params.get('status'),
        leave_type=query_params.get('leave_type'),
        employee_id=query_params.get('employee_id'),
        department=query_params.get('department')
    )

    if success:
        return success_response(data=result, message="Company leave requests fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_ALL_LEAVE_FAILED", status_code=status_code)


@leave_bp.route('/<leave_id>/review', methods=['POST'])
@hr_or_admin_required
def review_request(leave_id):
    """Approve or reject a leave request (HR/Admin)."""
    current_user = get_current_user()
    json_data = request.get_json(silent=True) or {}
    try:
        data = leave_review_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = review_leave_request(
        leave_id=leave_id,
        action=data['action'],
        comment=data.get('comment'),
        hr_user=current_user
    )

    if success:
        return success_response(data=result, message=f"Leave request {data['action'].lower()}d successfully", status_code=status_code)
    else:
        return error_response(message=result, code="REVIEW_LEAVE_FAILED", status_code=status_code)


@leave_bp.route('/<leave_id>', methods=['DELETE'])
@jwt_required()
def cancel_request(leave_id):
    """Cancel a pending leave request."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    success, result, status_code = cancel_leave_request(current_user, leave_id)
    if success:
        return success_response(message=result, status_code=status_code)
    else:
        return error_response(message=result, code="CANCEL_LEAVE_FAILED", status_code=status_code)
