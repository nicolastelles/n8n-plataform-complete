from src.models.user import db
from datetime import datetime

class Execution(db.Model):
    id = db.Column(db.String(50), primary_key=True)  # n8n execution ID
    workflow_id = db.Column(db.String(50), db.ForeignKey('workflow.id'), nullable=False)
    status = db.Column(db.String(20), nullable=False)  # success, error, running, waiting
    started_at = db.Column(db.DateTime)
    finished_at = db.Column(db.DateTime)
    execution_time = db.Column(db.Float)  # em segundos
    error_message = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Relacionamento com workflow
    workflow = db.relationship('Workflow', backref='executions')
    
    def __repr__(self):
        return f'<Execution {self.id}>'
    
    def to_dict(self):
        return {
            'id': self.id,
            'workflow_id': self.workflow_id,
            'status': self.status,
            'started_at': self.started_at.isoformat() if self.started_at else None,
            'finished_at': self.finished_at.isoformat() if self.finished_at else None,
            'execution_time': self.execution_time,
            'error_message': self.error_message,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

