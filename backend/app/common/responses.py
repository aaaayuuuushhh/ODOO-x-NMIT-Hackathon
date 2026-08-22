from flask import jsonify

def success_response(data=None, message="Operation successful", status_code=200):
    payload = {
        "success": True,
        "message": message,
        "data": data if data is not None else {}
    }
    return jsonify(payload), status_code

def error_response(message="An error occurred", code="BAD_REQUEST", details=None, status_code=400):
    payload = {
        "success": False,
        "message": message,
        "error": {
            "code": code,
            "details": details if details is not None else {}
        }
    }
    return jsonify(payload), status_code
