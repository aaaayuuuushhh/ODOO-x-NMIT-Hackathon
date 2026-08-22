from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from marshmallow import ValidationError
from backend.app.common.responses import success_response, error_response
from backend.app.common.decorators import get_current_user, hr_or_admin_required
from backend.app.schemas.notification_document_schemas import document_upload_schema, notification_query_schema
from backend.app.services.notification_document_service import (
    get_user_documents, get_all_company_documents, upload_employee_document
)

document_bp = Blueprint('documents', __name__)

@document_bp.route('/my-documents', methods=['GET'])
@jwt_required()
def get_my_docs():
    """Fetch documents uploaded for logged-in employee."""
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

    success, result, status_code = get_user_documents(
        user=current_user,
        page=query_params['page'],
        per_page=query_params['per_page']
    )

    if success:
        return success_response(data=result, message="Documents fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_DOCUMENTS_FAILED", status_code=status_code)


@document_bp.route('/all', methods=['GET'])
@hr_or_admin_required
def get_all_docs():
    """Company-wide documents log (HR/Admin)."""
    try:
        query_params = notification_query_schema.load(request.args.to_dict())
    except ValidationError as err:
        return error_response(
            message="Invalid query parameters",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = get_all_company_documents(
        page=query_params['page'],
        per_page=query_params['per_page']
    )

    if success:
        return success_response(data=result, message="Company documents fetched successfully", status_code=status_code)
    else:
        return error_response(message=result, code="FETCH_ALL_DOCUMENTS_FAILED", status_code=status_code)


@document_bp.route('/upload', methods=['POST'])
@hr_or_admin_required
def upload_doc():
    """Upload or attach document metadata for an employee (HR/Admin)."""
    current_user = get_current_user()
    json_data = request.get_json(silent=True) or {}
    try:
        data = document_upload_schema.load(json_data)
    except ValidationError as err:
        return error_response(
            message="Validation error",
            code="VALIDATION_ERROR",
            details=err.messages,
            status_code=422
        )

    success, result, status_code = upload_employee_document(data, current_user)
    if success:
        return success_response(data=result, message="Document uploaded successfully", status_code=status_code)
    else:
        return error_response(message=result, code="UPLOAD_DOCUMENT_FAILED", status_code=status_code)
