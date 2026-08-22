from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from marshmallow import ValidationError
from backend.app.common.responses import success_response, error_response
from backend.app.common.decorators import get_current_user
from backend.app.schemas.notification_document_schemas import notification_query_schema
from backend.app.services.notification_document_service import (
    get_user_notifications, mark_notification_read, mark_all_notifications_read
)

notification_bp = Blueprint('notifications', __name__)

@notification_bp.route('', methods=['GET'])
@jwt_required()
def get_notifications():
    """Fetch notifications for logged-in user."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    try:
        query_params = notification_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_user_notifications(
        user=current_user,
        unread_only=query_params['unread_only'],
        page=query_params['page'],
        per_page=query_params['per_page']
    )

    if success:
        return success_response(data=result, message="Notifications fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_NOTIFICATIONS_FAILED", status_code=status_code)


@notification_bp.route('/<notif_id>/read', methods=['PUT'])
@jwt_required()
def mark_read(notif_id):
    """Mark a notification as read."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    success, result, status_code = mark_notification_read(current_user, notif_id)
    if success:
        return success_response(data=result, message="Notification marked as read", status_code=status_code)
    else:
        return error_response(message=result, code="MARK_READ_FAILED", status_code=status_code)


@notification_bp.route('/read-all', methods=['PUT'])
@jwt_required()
def mark_all_read():
    """Mark all user notifications as read."""
    current_user = get_current_user()
    if not current_user:
        return error_response(message="User not found", code="UNAUTHORIZED", status_code=401)

    success, result, status_code = mark_all_notifications_read(current_user)
    if success:
        return success_response(message=result, status_code=status_code)
    else:
        return error_response(message=result, code="MARK_ALL_READ_FAILED", status_code=status_code)
