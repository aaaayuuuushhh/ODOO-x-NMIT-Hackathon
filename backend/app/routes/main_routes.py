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


@main_bp.route('/email/test-smtp', methods=['GET'])
def test_smtp():
    """Verifies SMTP connection credentials are valid without sending a real email."""
    from backend.app.services.email_service import test_smtp_connection
    ok, msg = test_smtp_connection()
    if ok:
        return success_response(data={"smtp_ok": True, "message": msg}, message=msg, status_code=200)
    else:
        return error_response(message=msg, code="SMTP_CONNECTION_FAILED", status_code=503)


@main_bp.route('/email/test', methods=['POST'])
def send_test_email():
    """
    Sends a real test email to verify end-to-end delivery.
    POST body (JSON): { "to": "recipient@example.com" }   (optional — defaults to HR_NOTIFICATION_EMAIL)
    """
    import os
    from backend.app.services.email_service import send_email
    data = request.get_json(silent=True) or {}
    hr_email = os.environ.get("HR_NOTIFICATION_EMAIL", "souvikkhaitan@gmail.com")
    to_email = data.get("to", hr_email).strip()

    body_text = (
        "This is a test email from Dayflow HRMS.\n\n"
        "If you received this, your SMTP configuration is working correctly!\n\n"
        "Regards,\nDayflow HRMS"
    )
    body_html = """
<!DOCTYPE html>
<html>
<body style="font-family:'Segoe UI',Arial,sans-serif;background:#f4f6fb;margin:0;padding:20px;">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:28px 32px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:20px;">&#x2705; Email Test Successful</h1>
      <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:13px;">Dayflow HRMS — SMTP Verification</p>
    </div>
    <div style="padding:28px 32px;">
      <p style="color:#374151;font-size:15px;">Your SMTP configuration is working correctly!</p>
      <p style="color:#374151;font-size:14px;">Leave request notifications will now be delivered to this inbox whenever an employee submits a leave application.</p>
    </div>
    <div style="background:#f9fafb;padding:14px 32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="color:#9ca3af;font-size:12px;margin:0;">Dayflow HRMS &bull; Automated Test &bull; Do not reply</p>
    </div>
  </div>
</body>
</html>"""

    ok, entry = send_email(to_email, "[Dayflow HRMS] Test Email — SMTP Verification", body_text, body_html)
    return success_response(
        data={"delivered_to": to_email, "entry": entry},
        message=f"Test email dispatched to {to_email}. Check server logs for SMTP result.",
        status_code=200
    )
