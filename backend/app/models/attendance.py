import uuid
from datetime import datetime, date
from backend.app.extensions import db
from backend.app.models.enums import AttendanceStatus

class Attendance(db.Model):
    __tablename__ = 'attendance'
    __table_args__ = (
        db.UniqueConstraint('employee_id', 'date', name='uq_attendance_employee_date'),
    )

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = db.Column(db.String(36), db.ForeignKey('employees.id', ondelete='CASCADE'), nullable=False, index=True)
    date = db.Column(db.Date, nullable=False, default=date.today, index=True)
    check_in = db.Column(db.DateTime(timezone=True), nullable=True)
    check_out = db.Column(db.DateTime(timezone=True), nullable=True)
    status = db.Column(db.Enum(AttendanceStatus, native_enum=False), nullable=False, default=AttendanceStatus.PRESENT)
    total_hours = db.Column(db.Numeric(5, 2), nullable=False, default=0.00)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    def calculate_hours(self):
        if self.check_in and self.check_out:
            delta = self.check_out - self.check_in
            hours = round(delta.total_seconds() / 3600.0, 2)
            self.total_hours = max(0.00, hours)
        return self.total_hours

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'date': self.date.isoformat() if self.date else None,
            'check_in': self.check_in.isoformat() if self.check_in else None,
            'check_out': self.check_out.isoformat() if self.check_out else None,
            'status': self.status.value if isinstance(self.status, AttendanceStatus) else self.status,
            'total_hours': float(self.total_hours) if self.total_hours is not None else 0.0,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<Attendance {self.employee_id} - {self.date} ({self.status})>"
