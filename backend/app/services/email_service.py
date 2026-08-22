import logging
import random
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from datetime import datetime

logger = logging.getLogger("email_service")

# In-memory store for verification codes: { email: { 'code': '123456', 'created_at': datetime } }
VERIFICATION_CODES = {}

# Outbox log to track sent emails for testing and audit: list of dicts
EMAIL_OUTBOX = []

def send_email(to_email, subject, body_text, body_html=None):
    """
    Sends an email to to_email via SMTP if configured, and logs to EMAIL_OUTBOX.
    """
    to_email = to_email.strip().lower()
    email_entry = {
        'to': to_email,
        'subject': subject,
        'body_text': body_text,
        'body_html': body_html or body_text,
        'sent_at': datetime.utcnow().isoformat()
    }
    EMAIL_OUTBOX.append(email_entry)
    
    logger.info("==================================================================")
    logger.info(f"[EMAIL DISPATCH] To: {to_email} | Subject: {subject}")
    logger.info(f"Body: {body_text}")
    logger.info("==================================================================")

    # Attempt real SMTP dispatch if SMTP configuration is present
    smtp_server = os.environ.get("SMTP_SERVER", "smtp.gmail.com")
    smtp_port = int(os.environ.get("SMTP_PORT", 587))
    smtp_user = os.environ.get("SMTP_USER")
    smtp_pass = os.environ.get("SMTP_PASSWORD")

    if smtp_user and smtp_pass:
        try:
            msg = MIMEMultipart("alternative")
            msg["Subject"] = subject
            msg["From"] = f"Dayflow HRMS <{smtp_user}>"
            msg["To"] = to_email

            part1 = MIMEText(body_text, "plain")
            msg.attach(part1)
            if body_html:
                part2 = MIMEText(body_html, "html")
                msg.attach(part2)

            if smtp_port == 465:
                with smtplib.SMTP_SSL(smtp_server, smtp_port) as server:
                    server.login(smtp_user, smtp_pass)
                    server.sendmail(smtp_user, to_email, msg.as_string())
            else:
                with smtplib.SMTP(smtp_server, smtp_port) as server:
                    server.starttls()
                    server.login(smtp_user, smtp_pass)
                    server.sendmail(smtp_user, to_email, msg.as_string())

            logger.info(f"[SMTP DISPATCH SUCCESS] Real email sent to {to_email}")
            print(f"--> [REAL EMAIL DELIVERED] Sent email to {to_email} via SMTP ({smtp_server})")
        except Exception as err:
            logger.error(f"[SMTP DISPATCH ERROR] Failed to send SMTP email to {to_email}: {str(err)}")
            print(f"--> [SMTP ERROR] Could not deliver email to {to_email}: {str(err)}")

    return True, email_entry


def test_smtp_connection():
    """
    Quick test to verify SMTP credentials are working.
    Returns (success: bool, message: str).
    """
    smtp_server = os.environ.get("SMTP_SERVER", "")
    smtp_port   = int(os.environ.get("SMTP_PORT", 587))
    smtp_user   = os.environ.get("SMTP_USER", "")
    smtp_pass   = os.environ.get("SMTP_PASSWORD", "")

    if not smtp_user or not smtp_pass:
        return False, "SMTP_USER or SMTP_PASSWORD not set in .env"

    try:
        if smtp_port == 465:
            with smtplib.SMTP_SSL(smtp_server, smtp_port, timeout=10) as server:
                server.login(smtp_user, smtp_pass)
        else:
            with smtplib.SMTP(smtp_server, smtp_port, timeout=10) as server:
                server.ehlo()
                server.starttls()
                server.login(smtp_user, smtp_pass)
        return True, f"SMTP connection to {smtp_server}:{smtp_port} successful!"
    except Exception as err:
        return False, f"SMTP connection failed: {str(err)}"



def send_login_alert_email(user_email, user_name="User", ip_address="127.0.0.1"):
    """
    Dispatches a security login alert email when a user logs in.
    """
    email = user_email.strip().lower()
    subject = f"Dayflow HRMS - Security Alert: New Login to Your Account ({email})"
    login_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    body = (
        f"Hello {user_name},\n\n"
        f"Security Notification: Your Dayflow HRMS account ({email}) was just logged into.\n\n"
        f"- Time: {login_time}\n"
        f"- IP Address: {ip_address}\n"
        f"- Device: Web Portal\n\n"
        f"If this was you, no action is needed. If you did not perform this login, please contact HR/Admin immediately.\n\n"
        f"Regards,\nDayflow HR Security Team"
    )

    return send_email(email, subject, body)


def send_verification_otp(user_email):
    """
    Generates a 6-digit verification code, stores it, and dispatches a verification email.
    """
    email = user_email.strip().lower()
    code = f"{random.randint(100000, 999999)}"
    VERIFICATION_CODES[email] = {
        'code': code,
        'created_at': datetime.utcnow()
    }
    
    subject = "Dayflow HRMS - Verify Your Email Address"
    body = (
        f"Hello,\n\n"
        f"Your Dayflow HRMS email verification code is: {code}\n\n"
        f"Please enter this 6-digit OTP code in the application to verify your email address.\n\n"
        f"Regards,\nDayflow HRMS Team"
    )
    send_email(email, subject, body)
    return code


def verify_user_otp(user_email, code):
    """
    Verifies the provided OTP code against stored codes for the given email.
    """
    email = user_email.strip().lower()
    stored = VERIFICATION_CODES.get(email)
    if not stored:
        return False, "No verification code requested for this email address."
    
    if stored['code'] != str(code).strip():
        return False, "Invalid verification code. Please check the code and try again."
    
    # Clean up after successful verification
    del VERIFICATION_CODES[email]
    return True, "Email address successfully verified."


def send_leave_notification_email(employee_name, employee_email, recipient_email, leave_type, start_date, end_date, days_count, reason, status="PENDING", review_comment=None):
    """
    Sends email notifications when leave requests are submitted or reviewed.
    Generates both a plain-text fallback and a rich HTML body.
    """
    if status == "PENDING":
        subject = f"[Dayflow HRMS] New Leave Request from {employee_name}"
        body_text = (
            f"New Leave Request Notification\n\n"
            f"Employee: {employee_name} ({employee_email})\n"
            f"Leave Type: {leave_type}\n"
            f"Duration: {start_date} to {end_date} ({days_count} days)\n"
            f"Reason: {reason}\n"
            f"Status: PENDING REVIEW\n\n"
            f"Please log in to the Dayflow HR Portal to review and approve or reject this request.\n\n"
            f"Regards,\nDayflow HRMS"
        )
        body_html = f"""
<!DOCTYPE html>
<html>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f6fb; margin: 0; padding: 20px;">
  <div style="max-width: 580px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 30px 32px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 22px; letter-spacing: 0.5px;">&#x1F4CB; New Leave Request</h1>
      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">Action Required — Dayflow HRMS</p>
    </div>
    <div style="padding: 32px;">
      <p style="color: #374151; font-size: 15px; margin-top: 0;">A new leave application has been submitted and requires your review.</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
        <tr style="background: #f9fafb;">
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280; width: 38%;">Employee</td>
          <td style="padding: 12px 16px; color: #111827;">{employee_name}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280;">Email</td>
          <td style="padding: 12px 16px; color: #111827;">{employee_email}</td>
        </tr>
        <tr style="background: #f9fafb;">
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280;">Leave Type</td>
          <td style="padding: 12px 16px; color: #111827;">{leave_type}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280;">Duration</td>
          <td style="padding: 12px 16px; color: #111827;">{start_date} &rarr; {end_date} &nbsp;<strong>({days_count} day{'s' if days_count != 1 else ''})</strong></td>
        </tr>
        <tr style="background: #f9fafb;">
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280;">Reason</td>
          <td style="padding: 12px 16px; color: #111827;">{reason}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280;">Status</td>
          <td style="padding: 12px 16px;"><span style="background: #fef3c7; color: #92400e; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;">PENDING REVIEW</span></td>
        </tr>
      </table>
      <div style="text-align: center; margin: 28px 0 12px;">
        <a href="http://localhost:8000/pages/hr-leave.html" style="display: inline-block; background: linear-gradient(135deg, #4f46e5, #7c3aed); color: #ffffff; padding: 13px 32px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 15px;">Review in HR Portal</a>
      </div>
    </div>
    <div style="background: #f9fafb; padding: 16px 32px; text-align: center; border-top: 1px solid #e5e7eb;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">Dayflow HRMS &bull; Automated Notification &bull; Do not reply to this email</p>
    </div>
  </div>
</body>
</html>"""
    else:
        subject = f"[Dayflow HRMS] Your {leave_type} Leave Request has been {status.title()}"
        body_text = (
            f"Leave Request Update\n\n"
            f"Dear {employee_name},\n\n"
            f"Your request for {leave_type} leave ({start_date} to {end_date}, {days_count} days) has been {status.upper()}.\n"
            f"Review Comment: {review_comment or 'N/A'}\n\n"
            f"Regards,\nDayflow HR Management Team"
        )
        status_color = "#16a34a" if status.upper() == "APPROVED" else "#dc2626"
        status_bg = "#f0fdf4" if status.upper() == "APPROVED" else "#fef2f2"
        body_html = f"""
<!DOCTYPE html>
<html>
<body style="font-family: 'Segoe UI', Arial, sans-serif; background: #f4f6fb; margin: 0; padding: 20px;">
  <div style="max-width: 580px; margin: auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); padding: 30px 32px; text-align: center;">
      <h1 style="color: #ffffff; margin: 0; font-size: 22px;">Leave Request {status.title()}</h1>
      <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">Dayflow HRMS Notification</p>
    </div>
    <div style="padding: 32px;">
      <p style="color: #374151; font-size: 15px; margin-top: 0;">Dear <strong>{employee_name}</strong>,</p>
      <p style="color: #374151; font-size: 15px;">Your leave request has been reviewed. Here are the details:</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
        <tr style="background: #f9fafb;">
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280; width: 38%;">Leave Type</td>
          <td style="padding: 12px 16px; color: #111827;">{leave_type}</td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280;">Duration</td>
          <td style="padding: 12px 16px; color: #111827;">{start_date} &rarr; {end_date} ({days_count} days)</td>
        </tr>
        <tr style="background: #f9fafb;">
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280;">Decision</td>
          <td style="padding: 12px 16px;"><span style="background: {status_bg}; color: {status_color}; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;">{status.upper()}</span></td>
        </tr>
        <tr>
          <td style="padding: 12px 16px; font-weight: 600; color: #6b7280;">Comment</td>
          <td style="padding: 12px 16px; color: #111827;">{review_comment or 'No comment provided.'}</td>
        </tr>
      </table>
    </div>
    <div style="background: #f9fafb; padding: 16px 32px; text-align: center; border-top: 1px solid #e5e7eb;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">Dayflow HRMS &bull; Automated Notification &bull; Do not reply to this email</p>
    </div>
  </div>
</body>
</html>"""

    send_email(recipient_email, subject, body_text, body_html)


