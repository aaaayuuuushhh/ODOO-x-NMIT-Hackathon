"""
Quick SMTP test — verifies connection and sends a real email to the HR address.
Run: .venv\Scripts\python tests/send_test_email.py
"""
import os, sys
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))

from dotenv import load_dotenv
load_dotenv()

from backend.app.services.email_service import test_smtp_connection, send_email

print("=" * 55)
print("  Dayflow HRMS — SMTP Live Test")
print("=" * 55)

# Step 1: Connection test
print("\n[1/2] Testing SMTP connection...")
ok, msg = test_smtp_connection()
print(f"      {'OK' if ok else 'FAILED'}: {msg}")

if not ok:
    print("\n  Check SMTP_USER / SMTP_PASSWORD in .env and retry.")
    sys.exit(1)

# Step 2: Send real email
hr_email = os.environ.get("HR_NOTIFICATION_EMAIL", "souvikkhaitan@gmail.com")
print(f"\n[2/2] Sending test email to {hr_email}...")

body_text = (
    "Dayflow HRMS — Email System Live!\n\n"
    "Your SMTP configuration is working correctly.\n"
    "Leave request notifications will now be delivered to this inbox.\n\n"
    "Regards,\nDayflow HRMS"
)

body_html = """<!DOCTYPE html>
<html>
<body style="font-family:'Segoe UI',Arial,sans-serif;background:#f4f6fb;margin:0;padding:20px;">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
    <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:28px 32px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:22px;">Email Delivery Working!</h1>
      <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:13px;">Dayflow HRMS - Live Notification Test</p>
    </div>
    <div style="padding:28px 32px;">
      <p style="color:#374151;font-size:15px;">Your email integration is <strong>fully configured and live</strong>.</p>
      <p style="color:#374151;font-size:14px;">
        From now on, every time an employee submits a leave request,
        you will receive a detailed notification email at this inbox.
      </p>
      <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:16px;margin:20px 0;">
        <p style="color:#166534;font-size:14px;margin:0;">
          souvikkhaitan@gmail.com will receive all HR leave alerts.
        </p>
      </div>
    </div>
    <div style="background:#f9fafb;padding:14px 32px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="color:#9ca3af;font-size:12px;margin:0;">Dayflow HRMS - Automated Test Email</p>
    </div>
  </div>
</body>
</html>"""

result_ok, entry = send_email(
    hr_email,
    "[Dayflow HRMS] Email System Live - Test Successful!",
    body_text,
    body_html
)

print(f"      {'DELIVERED' if result_ok else 'FAILED'}: sent to {entry['to']}")
print("\n" + "=" * 55)
print("  Check souvikkhaitan@gmail.com inbox now!")
print("=" * 55)
