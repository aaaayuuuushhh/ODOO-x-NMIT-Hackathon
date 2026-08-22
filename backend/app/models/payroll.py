import uuid
from datetime import datetime, date
from backend.app.extensions import db
from backend.app.models.enums import PayrollStatus

class SalaryStructure(db.Model):
    __tablename__ = 'salary_structures'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = db.Column(db.String(36), db.ForeignKey('employees.id', ondelete='CASCADE'), unique=True, nullable=False)
    basic_salary = db.Column(db.Numeric(12, 2), nullable=False, default=0.00)
    allowances = db.Column(db.Numeric(12, 2), nullable=False, default=0.00)
    deductions = db.Column(db.Numeric(12, 2), nullable=False, default=0.00)
    effective_from = db.Column(db.Date, nullable=False, default=date.today)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    @property
    def gross_salary(self):
        basic = float(self.basic_salary or 0.0)
        allow = float(self.allowances or 0.0)
        return round(basic + allow, 2)

    @property
    def net_salary(self):
        gross = self.gross_salary
        deduct = float(self.deductions or 0.0)
        return round(gross - deduct, 2)

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'basic_salary': float(self.basic_salary) if self.basic_salary is not None else 0.0,
            'allowances': float(self.allowances) if self.allowances is not None else 0.0,
            'deductions': float(self.deductions) if self.deductions is not None else 0.0,
            'gross_salary': self.gross_salary,
            'net_salary': self.net_salary,
            'effective_from': self.effective_from.isoformat() if self.effective_from else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<SalaryStructure employee={self.employee_id} net={self.net_salary}>"


class PayrollRecord(db.Model):
    __tablename__ = 'payroll_records'
    __table_args__ = (
        db.UniqueConstraint('employee_id', 'month', 'year', name='uq_payroll_employee_month_year'),
    )

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = db.Column(db.String(36), db.ForeignKey('employees.id', ondelete='CASCADE'), nullable=False, index=True)
    month = db.Column(db.Integer, nullable=False)
    year = db.Column(db.Integer, nullable=False)
    basic_salary = db.Column(db.Numeric(12, 2), nullable=False, default=0.00)
    allowances = db.Column(db.Numeric(12, 2), nullable=False, default=0.00)
    deductions = db.Column(db.Numeric(12, 2), nullable=False, default=0.00)
    net_salary = db.Column(db.Numeric(12, 2), nullable=False, default=0.00)
    status = db.Column(db.Enum(PayrollStatus, native_enum=False), nullable=False, default=PayrollStatus.DRAFT)
    created_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'month': self.month,
            'year': self.year,
            'basic_salary': float(self.basic_salary) if self.basic_salary is not None else 0.0,
            'allowances': float(self.allowances) if self.allowances is not None else 0.0,
            'deductions': float(self.deductions) if self.deductions is not None else 0.0,
            'net_salary': float(self.net_salary) if self.net_salary is not None else 0.0,
            'status': self.status.value if isinstance(self.status, PayrollStatus) else self.status,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f"<PayrollRecord {self.employee_id} {self.year}-{self.month:02d} ({self.status})>"
