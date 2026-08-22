from backend.app.routes.main_routes import main_bp
from backend.app.routes.auth_routes import auth_bp
from backend.app.routes.employee_routes import employee_bp
from backend.app.routes.attendance_routes import attendance_bp
from backend.app.routes.leave_routes import leave_bp
from backend.app.routes.payroll_routes import payroll_bp
from backend.app.routes.notification_routes import notification_bp
from backend.app.routes.document_routes import document_bp

__all__ = [
    'main_bp', 'auth_bp', 'employee_bp', 'attendance_bp', 
    'leave_bp', 'payroll_bp', 'notification_bp', 'document_bp'
]
