import logging
from backend.app.extensions import db
from backend.app.models import User, Employee, Notification, Document

logger = logging.getLogger(__name__)

# --- NOTIFICATIONS SERVICE ---

def get_user_notifications(user, unread_only=False, page=1, per_page=20):
    """Fetches in-app notifications for authenticated user."""
    try:
        query = Notification.query.filter_by(user_id=user.id)
        if unread_only:
            query = query.filter_by(is_read=False)

        pagination = query.order_by(Notification.created_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        records = [n.to_dict() for n in pagination.items]
        unread_count = Notification.query.filter_by(user_id=user.id, is_read=False).count()

        return True, {
            'notifications': records,
            'unread_count': unread_count,
            'page': pagination.page,
            'pages': pagination.pages,
            'total': pagination.total,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching notifications for user {user.id}: {str(e)}", exc_info=True)
        return False, f"Failed to fetch notifications: {str(e)}", 500


def mark_notification_read(user, notif_id):
    """Marks a single notification as read."""
    try:
        notif = Notification.query.filter_by(id=notif_id, user_id=user.id).first()
        if not notif:
            return False, "Notification not found.", 404

        notif.is_read = True
        db.session.commit()
        return True, notif.to_dict(), 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error marking notification {notif_id} read: {str(e)}", exc_info=True)
        return False, f"Failed to mark notification read: {str(e)}", 500


def mark_all_notifications_read(user):
    """Marks all notifications as read for authenticated user."""
    try:
        Notification.query.filter_by(user_id=user.id, is_read=False).update({'is_read': True})
        db.session.commit()
        return True, "All notifications marked as read.", 200

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error marking all notifications read for user {user.id}: {str(e)}", exc_info=True)
        return False, f"Failed to mark all notifications read: {str(e)}", 500


# --- DOCUMENTS SERVICE ---

def get_user_documents(user, page=1, per_page=20):
    """Fetches documents linked to logged-in employee."""
    try:
        if not user.employee:
            return False, "No employee profile linked to user account.", 400

        query = Document.query.filter_by(employee_id=user.employee.id)
        pagination = query.order_by(Document.uploaded_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        records = [d.to_dict() for d in pagination.items]

        return True, {
            'documents': records,
            'page': pagination.page,
            'pages': pagination.pages,
            'total': pagination.total,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching documents for user {user.id}: {str(e)}", exc_info=True)
        return False, f"Failed to fetch documents: {str(e)}", 500


def get_all_company_documents(page=1, per_page=20, employee_id=None):
    """Company-wide documents log for HR / Admin."""
    try:
        query = Document.query.join(Employee, Document.employee_id == Employee.id)
        if employee_id:
            query = query.filter((Employee.id == employee_id) | (Employee.employee_id == employee_id))

        pagination = query.order_by(Document.uploaded_at.desc()).paginate(
            page=page, per_page=per_page, error_out=False
        )

        items = []
        for doc in pagination.items:
            doc_dict = doc.to_dict()
            if doc.employee:
                doc_dict['employee_name'] = doc.employee.full_name
                doc_dict['employee_code'] = doc.employee.employee_id
            items.append(doc_dict)

        return True, {
            'documents': items,
            'page': pagination.page,
            'pages': pagination.pages,
            'total': pagination.total,
            'per_page': pagination.per_page
        }, 200

    except Exception as e:
        logger.error(f"Error fetching company documents: {str(e)}", exc_info=True)
        return False, f"Failed to fetch company documents: {str(e)}", 500


def upload_employee_document(data, hr_user):
    """Uploads/attaches document metadata for an employee."""
    try:
        emp_identifier = data['employee_id'].strip()
        employee = Employee.query.filter(
            (Employee.id == emp_identifier) | (Employee.employee_id == emp_identifier)
        ).first()

        if not employee:
            return False, "Target employee not found.", 404

        file_url_val = data.get('file_url') or data.get('file_path') or ""
        doc = Document(
            employee_id=employee.id,
            document_name=data['document_name'].strip(),
            document_type=data['document_type'].strip(),
            file_path=file_url_val.strip()
        )
        db.session.add(doc)

        # Notify Employee
        if employee.user_id:
            notif = Notification(
                user_id=employee.user_id,
                title="New Document Uploaded",
                message=f"Document '{doc.document_name}' has been uploaded to your profile.",
                type="DOCUMENT"
            )
            db.session.add(notif)

        db.session.commit()

        res_data = doc.to_dict()
        res_data['employee_name'] = employee.full_name
        return True, res_data, 201

    except Exception as e:
        db.session.rollback()
        logger.error(f"Error uploading document for {data.get('employee_id')}: {str(e)}", exc_info=True)
        return False, f"Failed to upload document: {str(e)}", 500
