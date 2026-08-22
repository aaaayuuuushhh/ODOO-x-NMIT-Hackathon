from marshmallow import Schema, fields, validate
from backend.app.models.enums import UserRole

class RegisterSchema(Schema):
    employee_id = fields.String(required=True, validate=validate.Length(min=3, max=50))
    email = fields.Email(required=True, validate=validate.Length(max=255))
    password = fields.String(required=True, validate=validate.Length(min=6, max=100))
    first_name = fields.String(required=True, validate=validate.Length(min=1, max=100))
    last_name = fields.String(required=True, validate=validate.Length(min=1, max=100))
    role = fields.String(load_default=UserRole.EMPLOYEE.value, validate=validate.OneOf([r.value for r in UserRole]))
    phone = fields.String(allow_none=True, validate=validate.Length(max=20))
    department = fields.String(allow_none=True, validate=validate.Length(max=100))
    designation = fields.String(allow_none=True, validate=validate.Length(max=100))

class LoginSchema(Schema):
    identifier = fields.String(required=True, metadata={"description": "Email address or Employee ID"})
    password = fields.String(required=True)

class ChangePasswordSchema(Schema):
    old_password = fields.String(required=True)
    new_password = fields.String(required=True, validate=validate.Length(min=6, max=100))

register_schema = RegisterSchema()
login_schema = LoginSchema()
change_password_schema = ChangePasswordSchema()
