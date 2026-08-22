from marshmallow import Schema, fields, validate

class DocumentUploadSchema(Schema):
    employee_id = fields.String(required=True)
    document_name = fields.String(required=True, validate=validate.Length(min=1, max=255))
    document_type = fields.String(required=True, validate=validate.Length(min=1, max=100))
    file_url = fields.String(required=True, validate=validate.Length(max=500))

class NotificationQuerySchema(Schema):
    page = fields.Integer(load_default=1, validate=validate.Range(min=1))
    per_page = fields.Integer(load_default=20, validate=validate.Range(min=1, max=100))
    unread_only = fields.Boolean(load_default=False)

document_upload_schema = DocumentUploadSchema()
notification_query_schema = NotificationQuerySchema()
