import uuid
from datetime import datetime
from backend.app.extensions import db
from backend.app.models.enums import LeaveType, LeaveStatus

class LeaveRequest(db.Model):
    __tablename__ = 'leave_requests'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = db.Column(db.String(36), db.ForeignKey('employees.id', ondelete='CASCADE'), nullable=False, index=True)
    leave_type = db.Column(db.Enum(LeaveType, native_enum=False), nullable=False)
    start_date = db.Column(db.Date, nullable=False)
    end_date = db.Column(db.Date, nullable=False)
    days_count = db.Column(db.Integer, nullable=False, default=1)
    reason = db.Column(db.Text, nullable=True)
    status = db.Column(db.Enum(LeaveStatus, native_enum=False), nullable=False, default=LeaveStatus.PENDING, index=True)
    reviewed_by = db.Column(db.String(36), db.ForeignKey('employees.id', ondelete='SET NULL'), nullable=True)
    review_comment = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    def calculate_days(self):
        if self.start_date and self.end_date:
            delta = (self.end_date - self.start_date).days + 1
            self.days_count = max(1, delta)
        return self.days_count

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'leave_type': self.leave_type.value if isinstance(self.leave_type, LeaveType) else self.leave_type,
            'start_date': self.start_date.isoformat() if self.start_date else None,
            'end_date': self.end_date.isoformat() if self.end_date else None,
            'days_count': self.days_count,
            'reason': self.reason,
            'status': self.status.value if isinstance(self.status, LeaveStatus) else self.status,
            'reviewed_by': self.reviewed_by,
            'review_comment': self.review_comment,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<LeaveRequest {self.employee_id}: {self.leave_type} ({self.status})>"
