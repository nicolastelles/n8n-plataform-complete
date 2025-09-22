from src.models.user import db
from datetime import datetime

class Credential(db.Model):
    id = db.Column(db.String(50), primary_key=True)  # n8n credential ID
    name = db.Column(db.String(200), nullable=False)
    credential_type = db.Column(db.String(100), nullable=False)  # google, evolution, github, etc.
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f'<Credential {self.name}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'credential_type': self.credential_type,
            'is_active': self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None
        }

