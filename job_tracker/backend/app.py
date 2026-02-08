import os
import json
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from models import db, Job, Resume
import ai_utils

# Initialize App
# Serve static files from the separate frontend folder
app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app) # Enable CORS for frontend communication

# Config
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///jobtracker.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['UPLOAD_FOLDER'] = 'uploads'

# Initialize DB
db.init_app(app)

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

with app.app_context():
    db.create_all()

@app.route('/')
def home():
    return send_from_directory(app.static_folder, 'index.html')

# --- Job Tracker Routes ---
@app.route('/api/jobs', methods=['GET'])
def get_jobs():
    jobs = Job.query.all()
    return jsonify([job.to_dict() for job in jobs])

@app.route('/api/jobs', methods=['POST'])
def add_job():
    data = request.json
    new_job = Job(
        company=data.get('company'),
        role=data.get('role'),
        status=data.get('status', 'Applied'),
        description=data.get('description', '')
    )
    db.session.add(new_job)
    db.session.commit()
    return jsonify(new_job.to_dict()), 201

@app.route('/api/jobs/<int:job_id>', methods=['DELETE'])
def delete_job(job_id):
    job = Job.query.get_or_404(job_id)
    db.session.delete(job)
    db.session.commit()
    return jsonify({"message": "Job deleted"})

@app.route('/api/jobs/<int:job_id>', methods=['PUT'])
def update_job(job_id):
    job = Job.query.get_or_404(job_id)
    data = request.json
    job.status = data.get('status', job.status)
    db.session.commit()
    return jsonify(job.to_dict())

# --- Resume Analyzer Routes ---
@app.route('/api/analyze-resume', methods=['POST'])
def analyze_resume():
    if 'resume' not in request.files:
        return jsonify({"error": "No resume file provided"}), 400
    
    resume_file = request.files['resume']
    # Save file temporarily or read content directly
    # For text/pdf extraction, we'll need a helper. For now assuming text or doing basic helper
    content = ai_utils.extract_text_from_file(resume_file)
    
    score_data = ai_utils.analyze_resume_with_gemini(content)
    return jsonify(score_data)

# --- Match & Improvement Routes ---
@app.route('/api/match-job', methods=['POST'])
def match_job():
    data = request.json
    resume_text = data.get('resume_text')
    job_description = data.get('job_description')
    
    if not resume_text or not job_description:
        return jsonify({"error": "Missing resume text or job description"}), 400

    match_analysis = ai_utils.match_resume_to_job(resume_text, job_description)
    return jsonify(match_analysis)

# --- Mock Test Routes ---
@app.route('/api/generate-mock-test', methods=['POST'])
def generate_test():
    data = request.json
    job_description = data.get('job_description')
    resume_text = data.get('resume_text', '') # Optional, but helps tailor questions
    
    questions = ai_utils.generate_interview_questions(job_description, resume_text)
    return jsonify(questions)

if __name__ == '__main__':
    app.run(debug=True, port=5000)
