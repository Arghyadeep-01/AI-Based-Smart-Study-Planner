from flask import Flask, request, jsonify
from flask_cors import CORS
from engine import SchedulingEngine

app = Flask(__name__)
CORS(app)
engine = SchedulingEngine()

@app.route('/generate-schedule', methods=['POST'])
def generate_schedule():
    data = request.json
    subjects = data.get('subjects', [])
    available_hours = data.get('available_hours', 4)
    
    if not subjects:
        return jsonify({"error": "No subjects provided"}), 400
        
    schedule = engine.generate_plan(subjects, available_hours)
    return jsonify({
        "status": "success",
        "schedule": schedule
    })

if __name__ == '__main__':
    app.run(port=8000, debug=True)
