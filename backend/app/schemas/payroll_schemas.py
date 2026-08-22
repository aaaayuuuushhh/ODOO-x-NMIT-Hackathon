from marshmallow import Schema, fields, validate
from backend.app.models.enums import PayrollStatus

class SalaryStructureSchema(Schema):
    basic_salary = fields.Float(required=True, validate=validate.Range(min=0))
    allowances = fields.Float(load_default=0.0, validate=validate.Range(min=0))
    deductions = fields.Float(load_default=0.0, validate=validate.Range(min=0))
    effective_from = fields.Date(allow_none=True)

class GeneratePayrollSchema(Schema):
    month = fields.Integer(required=True, validate=validate.Range(min=1, max=12))
    year = fields.Integer(required=True, validate=validate.Range(min=2000, max=2100))
    department = fields.String(allow_none=True)

class PayrollQuerySchema(Schema):
    page = fields.Integer(load_default=1, validate=validate.Range(min=1))
    per_page = fields.Integer(load_default=20, validate=validate.Range(min=1, max=100))
    month = fields.Integer(allow_none=True, validate=validate.Range(min=1, max=12))
    year = fields.Integer(allow_none=True, validate=validate.Range(min=2000, max=2100))
    department = fields.String(allow_none=True)
    status = fields.String(allow_none=True, validate=validate.OneOf([ps.value for ps in PayrollStatus]))

salary_structure_schema = SalaryStructureSchema()
generate_payroll_schema = GeneratePayrollSchema()
payroll_query_schema = PayrollQuerySchema()
