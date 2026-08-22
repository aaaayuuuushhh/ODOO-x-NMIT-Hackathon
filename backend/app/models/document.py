import uuid
from datetime import datetime
from backend.app.extensions import db

class Document(db.Model):
    __tablename__ = 'documents'

    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    employee_id = db.Column(db.String(36), db.ForeignKey('employees.id', ondelete='CASCADE'), nullable=False, index=True)
    document_name = db.Column(db.String(255), nullable=False)
    document_type = db.Column(db.String(100), nullable=False)
    file_path = db.Column(db.Text, nullable=False)
    uploaded_at = db.Column(db.DateTime(timezone=True), nullable=False, default=datetime.utcnow)

    @property
    def file_url(self):
        return self.file_path

    @property
    def created_at(self):
        return self.uploaded_at

    def to_dict(self):
        return {
            'id': self.id,
            'employee_id': self.employee_id,
            'document_name': self.document_name,
            'document_type': self.document_type,
            'file_path': self.file_path,
            'file_url': self.file_path,
            'uploaded_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
            'created_at': self.uploaded_at.isoformat() if self.uploaded_at else None,
        }

    def __repr__(self):
        return f"<Document {self.document_name} ({self.employee_id})>"
