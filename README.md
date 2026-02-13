# AI-Based Smart Study Planner

A comprehensive full-stack application that leverages an AI priority engine to generate optimal study schedules for students based on exam proximity, subject difficulty, and current confidence levels.

## 🚀 Key Features
- **AI Subject Prioritization**: Calculates priority using a weighted formula.
- **Dynamic Weekly Timetable**: Generates optimized study blocks.
- **Focus Timer**: Built-in Pomodoro timer for productivity tracking.
- **Performance Analytics**: Visualizes confidence levels across subjects.
- **Spaced Repetition Ready**: Logic included for SM-2 based revision planning.

## 📋 Prerequisites
- **Node.js** (v16.0 or higher)
- **Python** (v3.8 or higher)
- **MongoDB** (Local or Atlas instance)

## 🛠️ Installation

### 1. Backend Setup
    cd backend
    npm install

Create a `.env` file in the `backend/` directory:
    PORT=5000
    MONGODB_URI=mongodb://localhost:27017/studyplanner
    JWT_SECRET=your_secret_key
    AI_SERVICE_URL=http://localhost:8000

### 2. AI Service Setup
    cd algorithm
    pip install -r requirements.txt

### 3. Frontend Setup
    cd frontend
    npm install

## 🏃 Running the Application

You need to run three separate services:

1.  **AI Engine**:
    cd algorithm
    python app.py
    (Runs on port 8000)

2.  **Backend API**:
    cd backend
    npm run dev
    (Runs on port 5000)

3.  **Frontend**:
    cd frontend
    npm start
    (Runs on port 3000)

## 🧠 AI Logic Explained
The Planner uses a Priority Score (P):
`P = (Difficulty / Confidence) * (1 / Days Until Exam)`

- **Difficulty (1-10)**: How hard the student finds the subject.
- **Confidence (1-10)**: Current mastery level.
- **Days Until Exam**: Urgency factor.

The system allocates hours proportionally to subjects with the highest priority score.

## 📁 Project Structure
- `backend/`: Express server, JWT Auth, and Mongoose interfaces.
- `algorithm/`: Flask-based Python service for scheduling logic.
- `frontend/`: React components, layout, and visualization tools.
