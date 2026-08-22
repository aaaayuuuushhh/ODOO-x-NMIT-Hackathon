from marshmallow import Schema, fields, validate
from backend.app.models.enums import UserRole

class EmployeeQuerySchema(Schema):
    page = fields.Integer(load_default=1, validate=validate.Range(min=1))
    per_page = fields.Integer(load_default=10, validate=validate.Range(min=1, max=100))
    search = fields.String(allow_none=True)
    department = fields.String(allow_none=True)
    designation = fields.String(allow_none=True)

class EmployeeCreateSchema(Schema):
    employee_id = fields.String(required=True, validate=validate.Length(min=3, max=50))
    email = fields.Email(required=True, validate=validate.Length(max=255))
    password = fields.String(required=True, validate=validate.Length(min=6, max=100))
    first_name = fields.String(required=True, validate=validate.Length(min=1, max=100))
    last_name = fields.String(required=True, validate=validate.Length(min=1, max=100))
    role = fields.String(load_default=UserRole.EMPLOYEE.value, validate=validate.OneOf([r.value for r in UserRole]))
    phone = fields.String(allow_none=True, validate=validate.Length(max=20))
    address = fields.String(allow_none=True)
    date_of_birth = fields.Date(allow_none=True)
    joining_date = fields.Date(allow_none=True)
    department = fields.String(allow_none=True, validate=validate.Length(max=100))
    designation = fields.String(allow_none=True, validate=validate.Length(max=100))
    profile_picture = fields.String(allow_none=True)

class EmployeeUpdateSchema(Schema):
    first_name = fields.String(validate=validate.Length(min=1, max=100))
    last_name = fields.String(validate=validate.Length(min=1, max=100))
    phone = fields.String(allow_none=True, validate=validate.Length(max=20))
    address = fields.String(allow_none=True)
    date_of_birth = fields.Date(allow_none=True)
    joining_date = fields.Date(allow_none=True)
    department = fields.String(allow_none=True, validate=validate.Length(max=100))
    designation = fields.String(allow_none=True, validate=validate.Length(max=100))
    profile_picture = fields.String(allow_none=True)
    is_active = fields.Boolean()
    role = fields.String(validate=validate.OneOf([r.value for r in UserRole]))

employee_query_schema = EmployeeQuerySchema()
employee_create_schema = EmployeeCreateSchema()
employee_update_schema = EmployeeUpdateSchema()
