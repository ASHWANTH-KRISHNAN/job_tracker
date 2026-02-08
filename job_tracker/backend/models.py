from flask_sqlalchemy import SQLAlchemy
from datetime import datetime

db = SQLAlchemy()

class Job(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    company = db.Column(db.String(100), nullable=False)
    role = db.Column(db.String(100), nullable=False)
    status = db.Column(db.String(50), default='Applied') # Applied, Interview, Offer, Rejected
    description = db.Column(db.Text, nullable=True)
    date_applied = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "company": self.company,
            "role": self.role,
            "status": self.status,
            "description": self.description,
            "date_applied": self.date_applied.strftime("%Y-%m-%d %H:%M")
        }

class Resume(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    filename = db.Column(db.String(200))
    cintent = db.Column(db.Text)
    upload_date = db.Column(db.DateTime, default=datetime.utcnow)
