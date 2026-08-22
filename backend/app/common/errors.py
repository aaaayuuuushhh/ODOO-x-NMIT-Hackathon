import logging
from flask import jsonify
from werkzeug.exceptions import HTTPException
from backend.app.common.responses import error_response

logger = logging.getLogger(__name__)

class APIException(Exception):
    def __init__(self, message, status_code=400, code="BAD_REQUEST", details=None):
        super().__init__(message)
        self.message = message
        self.status_code = status_code
        self.code = code
        self.details = details or {}

def register_error_handlers(app):

    @app.errorhandler(APIException)
    def handle_api_exception(error):
        return error_response(
            message=error.message,
            code=error.code,
            details=error.details,
            status_code=error.status_code
        )

    @app.errorhandler(400)
    def bad_request(error):
        return error_response("Bad request", code="BAD_REQUEST", status_code=400)

    @app.errorhandler(401)
    def unauthorized(error):
        return error_response("Authentication required", code="UNAUTHORIZED", status_code=401)

    @app.errorhandler(403)
    def forbidden(error):
        return error_response("Permission denied", code="FORBIDDEN", status_code=403)

    @app.errorhandler(404)
    def not_found(error):
        return error_response("Resource not found", code="NOT_FOUND", status_code=404)

    @app.errorhandler(409)
    def conflict(error):
        return error_response("Resource conflict", code="CONFLICT", status_code=409)

    @app.errorhandler(422)
    def unprocessable(error):
        return error_response("Validation error", code="VALIDATION_ERROR", status_code=422)

    @app.errorhandler(500)
    def internal_server_error(error):
        logger.error(f"Internal server error: {error}", exc_info=True)
        return error_response("An internal server error occurred", code="INTERNAL_SERVER_ERROR", status_code=500)

    @app.errorhandler(HTTPException)
    def handle_http_exception(error):
        return error_response(
            message=error.description,
            code=error.name.upper().replace(' ', '_'),
            status_code=error.code
        )

    @app.errorhandler(Exception)
    def handle_unexpected_error(error):
        logger.error(f"Unexpected error: {error}", exc_info=True)
        return error_response("An unexpected error occurred", code="INTERNAL_SERVER_ERROR", status_code=500)
