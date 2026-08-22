import logging
from datetime import date, datetime, timedelta
from calendar import monthrange
from sqlalchemy import extract, or_
from backend.app.extensions import db
from backend.app.models import User, Employee, Attendance, AttendanceStatus, UserRole

logger = logging.getLogger(__name__)

def _get_status_str(val):
    if val is None:
        return ""
    return val.value if isinstance(val, AttendanceStatus) else str(val)

def check_in_user(user):
    """
    Logs check-in time for current day.
    """
    try:
        if not user.employee:
            return False, "No employee profile linked to user account.", 400

        employee = user.employee
        today = date.today()
        now = datetime.now()

        existing = Attendance.query.filter_by(
            employee_id=employee.id,
            date=today
        ).first()

        if existing and existing.check_in:
            check_in_str = existing.check_in.strftime('%H:%M:%S')
            return False, f"Already checked in today at {check_in_str}.", 400

        if not existing:
            attendance = Attendance(
                employee_id=employee.id,
                date=today,
                check_in=now,
                status=AttendanceStatus.PRESENT
            )
            db.session.add(attendance)
        else:
            existing.check_in = now
            existing.status = AttendanceStatus.PRESENT
            attendance = existing

        db.session.commit()

        res_data = attendance.to_dict()
        res_data['employee_name'] = employee.full_name
        return True, res_data, 201 if not existing else 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Check-in error for user {user.id}: {str(e)}", exc_info=True)
        return False, f"Check-in failed: {str(e)}", 500


def check_out_user(user):
    """
    Logs check-out time and calculates working hours for current day.
    """
    try:
        if not user.employee:
            return False, "No employee profile linked to user account.", 400

        employee = user.employee
        today = date.today()
        now = datetime.now()

        attendance = Attendance.query.filter_by(
            employee_id=employee.id,
            date=today
        ).first()

        if not attendance or not attendance.check_in:
            return False, "You have not checked in today.", 400

        if attendance.check_out:
            check_out_str = attendance.check_out.strftime('%H:%M:%S')
            return False, f"Already checked out today at {check_out_str}.", 400

        attendance.check_out = now
        attendance.calculate_hours()

        # Update status if hours < 4.0
        current_status = _get_status_str(attendance.status)
        if attendance.total_hours is not None and attendance.total_hours < 4.0 and current_status != AttendanceStatus.LEAVE.value:
            attendance.status = AttendanceStatus.HALF_DAY

        db.session.commit()

        res_data = attendance.to_dict()
        res_data['employee_name'] = employee.full_name
        return True, res_data, 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Check-out error for user {user.id}: {str(e)}", exc_info=True)
        return False, f"Check-out failed: {str(e)}", 500


def get_user_attendance_history(user, start_date=None, end_date=None, month=None, year=None, page=1, per_page=20):
    """
    Fetches attendance history and summary stats for authenticated user.
    """
    try:
        if not user.employee:
            return False, "No employee profile linked to user account.", 400

        employee = user.employee
        query = Attendance.query.filter_by(employee_id=employee.id)

        if start_date:
            query = query.filter(Attendance.date >= start_date)
        if end_date:
            query = query.filter(Attendance.date <= end_date)
        if month:
            query = query.filter(extract('month', Attendance.date) == month)
        if year:
            query = query.filter(extract('year', Attendance.date) == year)

        pagination = query.order_by(Attendance.date.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        records = [att.to_dict() for att in pagination.items]

        # Calculate Statistics for the filtered dataset
        all_matching = query.all()
        total_present = sum(1 for a in all_matching if _get_status_str(a.status) == AttendanceStatus.PRESENT.value)
        total_half_day = sum(1 for a in all_matching if _get_status_str(a.status) == AttendanceStatus.HALF_DAY.value)
        total_absent = sum(1 for a in all_matching if _get_status_str(a.status) == AttendanceStatus.ABSENT.value)
        total_leave = sum(1 for a in all_matching if _get_status_str(a.status) == AttendanceStatus.LEAVE.value)
        total_hours_sum = sum(float(a.total_hours or 0.0) for a in all_matching)

        summary_stats = {
            'total_records': len(all_matching),
            'present_days': total_present,
            'half_days': total_half_day,
            'absent_days': total_absent,
            'leave_days': total_leave,
            'total_hours_worked': round(total_hours_sum, 2)
        }

        return True, {
            'records': records,
            'stats': summary_stats,
            'page': pagination.page,
            'pages': pagination.pages,
            'total': pagination.total,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching attendance history for user {user.id}: {str(e)}", exc_info=True)
        return False, f"Failed to fetch attendance history: {str(e)}", 500


def get_all_attendance_records(page=1, per_page=20, date_val=None, employee_id=None, department=None, status=None):
    """
    Fetches company-wide attendance log for HR / Admin.
    """
    try:
        query = Attendance.query.join(Employee, Attendance.employee_id == Employee.id)

        if date_val:
            query = query.filter(Attendance.date == date_val)
        if employee_id:
            query = query.filter(or_(Employee.id == employee_id, Employee.employee_id == employee_id))
        if department:
            query = query.filter(Employee.department.ilike(f"%{department.strip()}%"))
        if status:
            try:
                status_enum = AttendanceStatus(status.upper())
                query = query.filter(Attendance.status == status_enum)
            except ValueError:
                pass

        pagination = query.order_by(Attendance.date.desc(), Employee.first_name.asc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        items = []
        for att in pagination.items:
            att_dict = att.to_dict()
            if att.employee:
                att_dict['employee_name'] = att.employee.full_name
                att_dict['employee_code'] = att.employee.employee_id
                att_dict['department'] = att.employee.department
            items.append(att_dict)

        return True, {
            'records': items,
            'total': pagination.total,
            'page': pagination.page,
            'pages': pagination.pages,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching company attendance log: {str(e)}", exc_info=True)
        return False, f"Failed to fetch company attendance log: {str(e)}", 500


def manual_mark_attendance(data, hr_user):
    """
    Allows HR/Admin to manually add or override attendance record for an employee.
    """
    try:
        emp_identifier = data['employee_id'].strip()
        employee = Employee.query.filter(
            (Employee.id == emp_identifier) | (Employee.employee_id == emp_identifier)
        ).first()

        if not employee:
            return False, "Target employee not found.", 404

        target_date = data['date']
        try:
            status_enum = AttendanceStatus(data['status'].upper())
        except ValueError:
            return False, "Invalid attendance status.", 400

        attendance = Attendance.query.filter_by(
            employee_id=employee.id,
            date=target_date
        ).first()

        if not attendance:
            attendance = Attendance(
                employee_id=employee.id,
                date=target_date,
                status=status_enum,
                check_in=data.get('check_in'),
                check_out=data.get('check_out')
            )
            db.session.add(attendance)
        else:
            attendance.status = status_enum
            if 'check_in' in data:
                attendance.check_in = data['check_in']
            if 'check_out' in data:
                attendance.check_out = data['check_out']

        if attendance.check_in and attendance.check_out:
            attendance.calculate_hours()

        db.session.commit()

        res_data = attendance.to_dict()
        res_data['employee_name'] = employee.full_name
        return True, res_data, 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error marking attendance manually: {str(e)}", exc_info=True)
        return False, f"Failed to mark attendance: {str(e)}", 500
