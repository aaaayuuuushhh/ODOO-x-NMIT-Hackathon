import enum

class UserRole(str, enum.Enum):
    EMPLOYEE = 'EMPLOYEE'
    HR = 'HR'
    ADMIN = 'ADMIN'

class AttendanceStatus(str, enum.Enum):
    PRESENT = 'PRESENT'
    ABSENT = 'ABSENT'
    HALF_DAY = 'HALF_DAY'
    LEAVE = 'LEAVE'

class LeaveType(str, enum.Enum):
    PAID = 'PAID'
    SICK = 'SICK'
    CASUAL = 'CASUAL'
    UNPAID = 'UNPAID'

class LeaveStatus(str, enum.Enum):
    PENDING = 'PENDING'
    APPROVED = 'APPROVED'
    REJECTED = 'REJECTED'

class PayrollStatus(str, enum.Enum):
    DRAFT = 'DRAFT'
    PROCESSED = 'PROCESSED'
    PAID = 'PAID'
