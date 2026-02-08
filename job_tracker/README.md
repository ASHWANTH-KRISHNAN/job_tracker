# AI Job Tracker

This is a comprehensive Job Tracking application with AI-powered features.

## Features

- **Job Tracker**: Track applications, statuses, and dates.
- **Resume Analyzer**: Scores your resume vs ATS standards.
- **Job Matcher**: Compares your resume to a Job Description to find gaps.
- **Mock Interview**: Generates AI interview questions based on the Job Description.

## Setup Instructions

1. **Install Python Dependencies**:

   ```bash
   cd backend
   pip install -r requirements.txt
   ```

2. **Configure API Key**:
   - Open `backend/.env`
   - Replace `YOUR_API_KEY_HERE` with your generic Google Gemini API Key.
   - You can get one at: `https://aistudio.google.com/app/apikey`

3. **Run the Application**:

   ```bash
   python app.py
   ```

4. **Access the App**:
   - Open your browser and go to: `http://localhost:5000`
