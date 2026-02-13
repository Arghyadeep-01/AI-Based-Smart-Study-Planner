import datetime
from dateutil import parser

class SchedulingEngine:
    @staticmethod
    def calculate_priority(subject):
        """
        Formula: Priority = (Difficulty / Confidence) * (1 / Days Until Exam)
        Adjusted to handle small numbers and normalization.
        """
        difficulty = float(subject.get('difficulty', 5))
        confidence = float(subject.get('confidence', 5))
        
        # Prevent division by zero
        if confidence == 0: confidence = 1
        
        exam_date = parser.parse(str(subject.get('examDate')))
        days_until = (exam_date - datetime.datetime.now(datetime.timezone.utc)).days
        
        if days_until <= 0: days_until = 0.5 # Exam is today or past
        
        # Difficulty contribution (higher = higher priority)
        # Confidence contribution (lower = higher priority)
        # Reciprocal of days until (sooner = higher priority)
        priority_score = (difficulty / confidence) * (1.0 / days_until) * 100
        return priority_score

    @staticmethod
    def sm2_revision_logic(last_confidence):
        """
        Simplified Sm-2 Spaced Repetition Logic.
        Returns the number of days until next suggested revision.
        """
        if last_confidence < 3: # Poor understanding
            return 1
        elif last_confidence < 7: # Moderate
            return 3
        else: # High confidence
            return 7

    def generate_plan(self, subjects, available_hours):
        # Calculate priority scores for all subjects
        prioritized = []
        for s in subjects:
            score = self.calculate_priority(s)
            prioritized.append({
                "id": s.get('_id'),
                "name": s.get('name'),
                "priority": score,
                "confidence": s.get('confidence')
            })
        
        # Sort by priority descending
        prioritized.sort(key=lambda x: x['priority'], reverse=True)
        
        # Create a 7-day schedule
        schedule = []
        for day_offset in range(7):
            current_date = datetime.datetime.now() + datetime.timedelta(days=day_offset)
            daily_slots = []
            
            # Divide daily hours into 1-hour slots
            slots_to_fill = int(available_hours)
            
            # Very simple allocation: Give more slots to higher priority
            # In a real app, this would be more granular
            for i in range(slots_to_fill):
                # Pick a subject (weighted round robin or simple top)
                pick = prioritized[i % len(prioritized)] if prioritized else {"name": "Break"}
                daily_slots.append({
                    "time": f"Slot {i+1}",
                    "subject": pick['name']
                })
                
            schedule.append({
                "date": current_date.strftime("%Y-%m-%d"),
                "tasks": daily_slots
            })
            
        return schedule
