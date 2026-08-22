from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request, get_jwt
from backend.app.common.responses import error_response
from backend.app.models import User, UserRole

def get_current_user():
    """Helper to retrieve current User instance from JWT identity."""
    user_id = get_jwt_identity()
    if not user_id:
        return None
    return User.query.filter_by(id=user_id, is_active=True).first()

def roles_required(*allowed_roles):
    """
    Decorator to restrict endpoint access to specific UserRole(s).
    Usage: @roles_required(UserRole.ADMIN, UserRole.HR)
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            claims = get_jwt()
            user_id = get_jwt_identity()
            
            user = User.query.filter_by(id=user_id).first()
            if not user or not user.is_active:
                return error_response(
                    message="User account disabled or not found",
                    code="UNAUTHORIZED",
                    status_code=401
                )
            
            # Convert allowed roles to string values for comparison
            allowed_role_values = [
                r.value if isinstance(r, UserRole) else str(r) for r in allowed_roles
            ]
            
            user_role_val = user.role.value if isinstance(user.role, UserRole) else str(user.role)
            if user_role_val not in allowed_role_values:
                return error_response(
                    message=f"Access denied. Requires one of roles: {', '.join(allowed_role_values)}",
                    code="FORBIDDEN",
                    status_code=403
                )
            
            return fn(*args, **kwargs)
        return wrapper
    return decorator

def admin_required(fn):
    """Shortcut decorator for ADMIN role."""
    return roles_required(UserRole.ADMIN)(fn)

def hr_required(fn):
    """Shortcut decorator for HR role."""
    return roles_required(UserRole.HR)(fn)

def hr_or_admin_required(fn):
    """Shortcut decorator for HR or ADMIN role."""
    return roles_required(UserRole.ADMIN, UserRole.HR)(fn)
