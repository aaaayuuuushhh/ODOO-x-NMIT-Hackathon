from marshmallow import Schema, fields, validate, validates_schema, ValidationError
from backend.app.models.enums import LeaveType, LeaveStatus

class LeaveApplySchema(Schema):
    leave_type = fields.String(required=True, validate=validate.OneOf([lt.value for lt in LeaveType]))
    start_date = fields.Date(required=True)
    end_date = fields.Date(required=True)
    reason = fields.String(required=True, validate=validate.Length(min=5, max=500))

    @validates_schema
    def validate_dates(self, data, **kwargs):
        if data.get('start_date') and data.get('end_date'):
            if data['end_date'] < data['start_date']:
                raise ValidationError("End date cannot be prior to start date.", field_name="end_date")

class LeaveReviewSchema(Schema):
    action = fields.String(required=True, validate=validate.OneOf(['APPROVE', 'REJECT', 'APPROVED', 'REJECTED']))
    comment = fields.String(allow_none=True, validate=validate.Length(max=500))

class LeaveQuerySchema(Schema):
    page = fields.Integer(load_default=1, validate=validate.Range(min=1))
    per_page = fields.Integer(load_default=20, validate=validate.Range(min=1, max=100))
    status = fields.String(allow_none=True, validate=validate.OneOf([ls.value for ls in LeaveStatus]))
    leave_type = fields.String(allow_none=True, validate=validate.OneOf([lt.value for lt in LeaveType]))
    employee_id = fields.String(allow_none=True)
    department = fields.String(allow_none=True)

leave_apply_schema = LeaveApplySchema()
leave_review_schema = LeaveReviewSchema()
leave_query_schema = LeaveQuerySchema()
