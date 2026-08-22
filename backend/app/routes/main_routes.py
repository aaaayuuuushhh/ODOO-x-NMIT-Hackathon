from flask import Blueprint, request
from sqlalchemy import text
from backend.app.extensions import db
from backend.app.common.responses import success_response, error_response
from backend.app.services.db_sync import sync_database, seed_database, get_database_sync_summary

main_bp = Blueprint('main', __name__)

@main_bp.route('/health', methods=['GET'])
def health_check():
    db_status = "healthy"
    try:
        db.session.execute(text('SELECT 1'))
    except Exception as e:
        db_status = f"unhealthy: {str(e)}"

    is_healthy = db_status == "healthy"
    status_data = {
        "status": "online" if is_healthy else "degraded",
        "database": db_status,
        "api_version": "v1"
    }

    if is_healthy:
        return success_response(data=status_data, message="Dayflow API is running smoothly", status_code=200)
    else:
        return error_response(
            message="Dayflow API is running but database connection is degraded",
            code="DATABASE_UNHEALTHY",
            details=status_data,
            status_code=503
        )

@main_bp.route('/db/sync-status', methods=['GET'])
def db_sync_status():
    """Returns status summary of synchronized database tables and entity counts."""
    success, summary = get_database_sync_summary()
    if success:
        return success_response(data=summary, message="Database synchronization status fetched successfully", status_code=200)
    else:
        return error_response(message="Failed to retrieve database status", code="DB_STATUS_ERROR", details=summary, status_code=500)

@main_bp.route('/db/sync', methods=['POST'])
def trigger_db_sync():
    """Explicitly sync database tables and optionally seed data."""
    sync_ok, sync_msg = sync_database()
    if not sync_ok:
        return error_response(message=sync_msg, code="DB_SYNC_FAILED", status_code=500)

    data_payload = request.get_json(silent=True) or {}
    should_seed = data_payload.get('seed', False)
    force = data_payload.get('force', False)

    if should_seed:
        seed_ok, seed_msg = seed_database(force=force)
        if not seed_ok:
            return error_response(message=seed_msg, code="DB_SEED_FAILED", status_code=500)

    _, summary = get_database_sync_summary()
    return success_response(data=summary, message="Database successfully synchronized and verified.", status_code=200)
