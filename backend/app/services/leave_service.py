import os
import logging
from datetime import date
from sqlalchemy import or_
from backend.app.extensions import db
from backend.app.models import (
    User, Employee, LeaveRequest, Notification, LeaveType, LeaveStatus, UserRole
)

logger = logging.getLogger(__name__)

def _get_status_str(val):
    if val is None:
        return ""
    return val.value if isinstance(val, LeaveStatus) else str(val)

def _get_type_str(val):
    if val is None:
        return ""
    return val.value if isinstance(val, LeaveType) else str(val)

def apply_for_leave(user, data):
    """
    Submits a new leave request for authenticated employee.
    """
    try:
        if not user.employee:
            return False, "No employee profile linked to user account.", 400

        employee = user.employee
        start_date = data['start_date']
        end_date = data['end_date']
        if isinstance(start_date, str):
            from datetime import datetime
            start_date = datetime.strptime(start_date, "%Y-%m-%d").date()
        if isinstance(end_date, str):
            from datetime import datetime
            end_date = datetime.strptime(end_date, "%Y-%m-%d").date()
        days_count = (end_date - start_date).days + 1

        try:
            leave_type_enum = LeaveType(data['leave_type'].upper())
        except ValueError:
            return False, "Invalid leave type.", 400

        leave_req = LeaveRequest(
            employee_id=employee.id,
            leave_type=leave_type_enum,
            start_date=start_date,
            end_date=end_date,
            days_count=days_count,
            reason=data['reason'].strip(),
            status=LeaveStatus.PENDING
        )
        db.session.add(leave_req)
        db.session.flush()

        # Notify all HR/Admin users via In-App Notification
        from backend.app.services.email_service import send_leave_notification_email
        hr_users = User.query.filter(User.role.in_([UserRole.HR, UserRole.ADMIN])).all()

        # Build the set of HR email recipients from DB
        notified_emails = set()
        for hr_u in hr_users:
            notif = Notification(
                user_id=hr_u.id,
                title="New Leave Request",
                message=f"{employee.full_name} submitted a {days_count}-day {leave_type_enum.value} leave request.",
                type="LEAVE"
            )
            db.session.add(notif)

            if hr_u.email:
                notified_emails.add(hr_u.email.strip().lower())

        # Always include the designated HR notification email (from .env)
        hr_override_email = os.environ.get("HR_NOTIFICATION_EMAIL", "").strip().lower()
        if hr_override_email:
            notified_emails.add(hr_override_email)

        # Dispatch email to all collected HR recipients (deduped)
        for recipient_email in notified_emails:
            send_leave_notification_email(
                employee_name=employee.full_name,
                employee_email=employee.email,
                recipient_email=recipient_email,
                leave_type=leave_type_enum.value,
                start_date=str(start_date),
                end_date=str(end_date),
                days_count=days_count,
                reason=data['reason'].strip(),
                status="PENDING"
            )

        db.session.commit()

        res_data = leave_req.to_dict()
        res_data['employee_name'] = employee.full_name
        return True, res_data, 201

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error submitting leave request: {str(e)}", exc_info=True)
        return False, f"Failed to submit leave request: {str(e)}", 500


def get_user_leave_requests(user, status=None, leave_type=None, page=1, per_page=20):
    """
    Fetches leave request history and stats for authenticated employee.
    """
    try:
        if not user.employee:
            return False, "No employee profile linked to user account.", 400

        employee = user.employee
        query = LeaveRequest.query.filter_by(employee_id=employee.id)

        if status:
            try:
                status_enum = LeaveStatus(status.upper())
                query = query.filter(LeaveRequest.status == status_enum)
            except ValueError:
                pass

        if leave_type:
            try:
                type_enum = LeaveType(leave_type.upper())
                query = query.filter(LeaveRequest.leave_type == type_enum)
            except ValueError:
                pass

        pagination = query.order_by(LeaveRequest.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        records = [lr.to_dict() for lr in pagination.items]

        all_matching = query.all()
        total_pending = sum(1 for r in all_matching if _get_status_str(r.status) == LeaveStatus.PENDING.value)
        total_approved = sum(1 for r in all_matching if _get_status_str(r.status) == LeaveStatus.APPROVED.value)
        total_rejected = sum(1 for r in all_matching if _get_status_str(r.status) == LeaveStatus.REJECTED.value)

        stats = {
            'total_applied': len(all_matching),
            'pending': total_pending,
            'approved': total_approved,
            'rejected': total_rejected
        }

        return True, {
            'requests': records,
            'stats': stats,
            'page': pagination.page,
            'pages': pagination.pages,
            'total': pagination.total,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching leave requests for user {user.id}: {str(e)}", exc_info=True)
        return False, f"Failed to fetch leave requests: {str(e)}", 500


def get_all_leave_requests(page=1, per_page=20, status=None, leave_type=None, employee_id=None, department=None):
    """
    Fetches company-wide leave requests for HR / Admin.
    """
    try:
        query = LeaveRequest.query.join(Employee, LeaveRequest.employee_id == Employee.id)

        if status:
            try:
                status_enum = LeaveStatus(status.upper())
                query = query.filter(LeaveRequest.status == status_enum)
            except ValueError:
                pass

        if leave_type:
            try:
                type_enum = LeaveType(leave_type.upper())
                query = query.filter(LeaveRequest.leave_type == type_enum)
            except ValueError:
                pass

        if employee_id:
            query = query.filter(or_(Employee.id == employee_id, Employee.employee_id == employee_id))

        if department:
            query = query.filter(Employee.department.ilike(f"%{department.strip()}%"))

        pagination = query.order_by(LeaveRequest.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        items = []
        for lr in pagination.items:
            lr_dict = lr.to_dict()
            if lr.employee:
                lr_dict['employee_name'] = lr.employee.full_name
                lr_dict['employee_code'] = lr.employee.employee_id
                lr_dict['department'] = lr.employee.department
            items.append(lr_dict)

        return True, {
            'requests': items,
            'total': pagination.total,
            'page': pagination.page,
            'pages': pagination.pages,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching company leave requests: {str(e)}", exc_info=True)
        return False, f"Failed to fetch leave requests: {str(e)}", 500


def review_leave_request(leave_id, action, comment, hr_user):
    """
    Approves or rejects a leave request (HR / Admin action).
    """
    try:
        leave_req = LeaveRequest.query.filter_by(id=leave_id).first()
        if not leave_req:
            return False, "Leave request not found.", 404

        act_upper = action.strip().upper()
        if act_upper in ['APPROVE', 'APPROVED']:
            new_status = LeaveStatus.APPROVED
        elif act_upper in ['REJECT', 'REJECTED']:
            new_status = LeaveStatus.REJECTED
        else:
            return False, "Invalid review action. Must be APPROVE or REJECT.", 400

        leave_req.status = new_status
        leave_req.review_comment = comment.strip() if comment else None

        if hr_user and hr_user.employee:
            leave_req.reviewed_by = hr_user.employee.id

        # Notify applicant employee via In-App Notification and Email
        applicant_emp = leave_req.employee
        if applicant_emp and applicant_emp.user_id:
            leave_type_str = _get_type_str(leave_req.leave_type)
            notif = Notification(
                user_id=applicant_emp.user_id,
                title=f"Leave Request {new_status.value.title()}",
                message=f"Your {leave_type_str} leave request ({leave_req.start_date} to {leave_req.end_date}) was {new_status.value.lower()}.",
                type="LEAVE"
            )
            db.session.add(notif)

            # Send Email to Employee
            from backend.app.services.email_service import send_leave_notification_email
            send_leave_notification_email(
                employee_name=applicant_emp.full_name,
                employee_email=applicant_emp.email,
                recipient_email=applicant_emp.email,
                leave_type=leave_type_str,
                start_date=str(leave_req.start_date),
                end_date=str(leave_req.end_date),
                days_count=leave_req.days_count,
                reason=leave_req.reason,
                status=new_status.value,
                review_comment=leave_req.review_comment
            )

        db.session.commit()

        res_data = leave_req.to_dict()
        if applicant_emp:
            res_data['employee_name'] = applicant_emp.full_name
        return True, res_data, 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error reviewing leave request {leave_id}: {str(e)}", exc_info=True)
        return False, f"Failed to review leave request: {str(e)}", 500


def cancel_leave_request(user, leave_id):
    """
    Allows applicant employee to cancel their pending leave request.
    """
    try:
        if not user.employee:
            return False, "No employee profile linked to user account.", 400

        leave_req = LeaveRequest.query.filter_by(id=leave_id, employee_id=user.employee.id).first()
        if not leave_req:
            return False, "Leave request not found or access denied.", 404

        current_status = _get_status_str(leave_req.status)
        if current_status != LeaveStatus.PENDING.value:
            return False, f"Cannot cancel a leave request that is already {current_status}.", 400

        db.session.delete(leave_req)
        db.session.commit()
        return True, "Leave request cancelled successfully.", 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error cancelling leave request {leave_id}: {str(e)}", exc_info=True)
        return False, f"Failed to cancel leave request: {str(e)}", 500
