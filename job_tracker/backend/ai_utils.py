import google.generativeai as genai
import os
import json
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("GEMINI_API_KEY")
if API_KEY:
    genai.configure(api_key=API_KEY)

def extract_text_from_file(file_storage):
    """
    Extract text from a file (PDF or Text).
    For now, handling basic text/utf-8 files.
    TODO: Add PDF parsing logic (e.g. pypdf)
    """
    try:
        # Attempt to read as text
        return file_storage.read().decode('utf-8')
    except Exception as e:
        return f"Error reading file: {str(e)}"

def get_gemini_response(prompt):
    if not API_KEY:
        return {"error": "API Key is missing set GEMINI_API_KEY in .env"}
    
    try:
        model = genai.GenerativeModel('gemini-pro')
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        return str(e)

def analyze_resume_with_gemini(resume_text):
    prompt = f"""
    You are an expert ATS (Applicant Tracking System) and Resume Consultant.
    Analyze the following resume text:
    
    {resume_text}
    
    Provide the output in strict JSON format with the following keys:
    - score: (Integer 0-100)
    - strengths: (List of strings)
    - weaknesses: (List of strings)
    - summary: (Brief professional summary)
    
    Do not use Markdown formatting in the response, just raw JSON.
    """
    response_text = get_gemini_response(prompt)
    try:
        # Clean potential markdown code blocks
        clean_text = response_text.replace('```json', '').replace('```', '')
        return json.loads(clean_text)
    except Exception:
        return {"error": "Failed to parse AI response", "raw_response": response_text}

def match_resume_to_job(resume_text, job_description):
    prompt = f"""
    Compare the following resume with the job description.
    
    RESUME:
    {resume_text}
    
    JOB DESCRIPTION:
    {job_description}
    
    Provide the output in strict JSON format with the following keys:
    - match_percentage: (Integer 0-100)
    - missing_keywords: (List of strings)
    - improvement_tips: (List of actionable advice)
    - conclusion: (String judgment)

    Do not use Markdown formatting in the response, just raw JSON.
    """
    response_text = get_gemini_response(prompt)
    try:
        clean_text = response_text.replace('```json', '').replace('```', '')
        return json.loads(clean_text)
    except Exception:
        return {"error": "Failed to parse AI response", "raw_response": response_text}

def generate_interview_questions(job_description, resume_text=""):
    prompt = f"""
    Generate 5 technical and behavioral interview questions based on this job description.
    If a resume is provided, tailor 2 questions to the candidate's experience.
    
    JOB DESCRIPTION:
    {job_description}
    
    RESUME CONTEXT:
    {resume_text}
    
    Provide the output in strict JSON format with the following keys:
    - questions: List of objects {{ "id": 1, "question": "..." }}
    
    Do not use Markdown formatting in the response, just raw JSON.
    """
    response_text = get_gemini_response(prompt)
    try:
        clean_text = response_text.replace('```json', '').replace('```', '')
        return json.loads(clean_text)
    except Exception:
        return {"error": "Failed to parse AI response", "raw_response": response_text}
