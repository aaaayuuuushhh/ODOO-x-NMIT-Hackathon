from marshmallow import Schema, fields, validate
from backend.app.models.enums import AttendanceStatus

class AttendanceQuerySchema(Schema):
    page = fields.Integer(load_default=1, validate=validate.Range(min=1))
    per_page = fields.Integer(load_default=20, validate=validate.Range(min=1, max=100))
    start_date = fields.Date(allow_none=True)
    end_date = fields.Date(allow_none=True)
    month = fields.Integer(allow_none=True, validate=validate.Range(min=1, max=12))
    year = fields.Integer(allow_none=True, validate=validate.Range(min=2000, max=2100))
    employee_id = fields.String(allow_none=True)
    department = fields.String(allow_none=True)
    status = fields.String(allow_none=True, validate=validate.OneOf([s.value for s in AttendanceStatus]))

class ManualAttendanceSchema(Schema):
    employee_id = fields.String(required=True)
    date = fields.Date(required=True)
    status = fields.String(required=True, validate=validate.OneOf([s.value for s in AttendanceStatus]))
    check_in = fields.DateTime(allow_none=True)
    check_out = fields.DateTime(allow_none=True)
    notes = fields.String(allow_none=True)

attendance_query_schema = AttendanceQuerySchema()
manual_attendance_schema = ManualAttendanceSchema()
