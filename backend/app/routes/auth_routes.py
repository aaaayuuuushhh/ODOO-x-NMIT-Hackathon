from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError
from backend.app.common.responses import success_response, error_response
from backend.app.schemas.auth_schemas import register_schema, login_schema, change_password_schema
from backend.app.services.auth_service import (
    register_user, login_user, get_current_user_profile, change_password,
    request_email_verification, verify_email_otp
)

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    json_data = request.get_json(silent=True) or {}
    try:
        data = register_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = register_user(data)
    if success:
        return success_response(data=result, message="User registered successfully", status_code=status_code)
    else:
        return error_response(message=result, code="REGISTRATION_FAILED", status_code=status_code)


@auth_bp.route('/send-verification', methods=['POST'])
def send_verification():
    json_data = request.get_json(silent=True) or {}
    email = json_data.get('email')
    if not email:
        return error_response(message="Email address is required.", code="MISSING_EMAIL", status_code=400)

    success, result, status_code = request_email_verification(email)
    if success:
        return success_response(data=result, message="Verification code sent", status_code=status_code)
    else:
        return error_response(message=result, code="VERIFICATION_SEND_FAILED", status_code=status_code)


@auth_bp.route('/verify-email', methods=['POST'])
def verify_email():
    json_data = request.get_json(silent=True) or {}
    email = json_data.get('email')
    code = json_data.get('code')
    if not email or not code:
        return error_response(message="Both email and verification code are required.", code="MISSING_PARAMETERS", status_code=400)

    success, result, status_code = verify_email_otp(email, code)
    if success:
        return success_response(message=result, status_code=status_code)
    else:
        return error_response(message=result, code="VERIFICATION_FAILED", status_code=status_code)


@auth_bp.route('/login', methods=['POST'])

def login():
    json_data = request.get_json(silent=True) or {}
    try:
        data = login_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = login_user(data['identifier'], data['password'])
    if success:
        return success_response(data=result, message="Authentication successful", status_code=status_code)
    else:
        return error_response(message=result, code="AUTHENTICATION_FAILED", status_code=status_code)


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_me():
    user_id = get_jwt_identity()
    success, result, status_code = get_current_user_profile(user_id)
    if success:
        return success_response(data=result, message="User profile fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="PROFILE_ERROR", status_code=status_code)


@auth_bp.route('/change-password', methods=['POST'])
@jwt_required()
def change_user_password():
    user_id = get_jwt_identity()
    json_data = request.get_json(silent=True) or {}
    try:
        data = change_password_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = change_password(user_id, data['old_password'], data['new_password'])
    if success:
        return success_response(message=result, status_code=status_code)
    else:
        return error_response(message=result, code="CHANGE_PASSWORD_FAILED", status_code=status_code)


@auth_bp.route('/outbox', methods=['GET'])
def get_email_outbox():
    """Returns real-time list of all dispatched email notifications."""
    from backend.app.services.email_service import EMAIL_OUTBOX
    return success_response(data=EMAIL_OUTBOX, message="Email outbox fetched successfully")
