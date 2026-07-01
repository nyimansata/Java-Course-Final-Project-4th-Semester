import json
import sys
from datetime import datetime, timedelta


def compute_priority(item, subject=None):
    deadline = None
    if 'dueDate' in item:
        deadline = datetime.strptime(item['dueDate'], '%Y-%m-%d').date()
    elif 'examDate' in item:
        deadline = datetime.strptime(item['examDate'], '%Y-%m-%d').date()

    today = datetime.now().date()
    urgency = 0
    if deadline:
        days_left = (deadline - today).days
        urgency = max(0, 10 - days_left)

    difficulty = item.get('difficulty', 3)
    hours = item.get('estimatedHours', item.get('weeklyHours', 3))
    base = (urgency * 0.8) + (difficulty * 0.6) + (hours * 0.2)
    return round(base, 2)


def build_schedule(payload):
    subjects = payload.get('subjects', [])
    assignments = payload.get('assignments', [])
    exams = payload.get('exams', [])

    tasks = []
    for subject in subjects:
        tasks.append({
            'title': f"Review {subject['name']}",
            'type': 'Subject Review',
            'suggestedDay': 'Monday',
            'recommendedHours': subject.get('weeklyHours', 3),
            'priorityScore': compute_priority(subject),
        })

    for assignment in assignments:
        tasks.append({
            'title': assignment['title'],
            'type': 'Assignment',
            'suggestedDay': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][len(tasks) % 6],
            'recommendedHours': assignment.get('estimatedHours', 3),
            'priorityScore': compute_priority(assignment),
        })

    for exam in exams:
        tasks.append({
            'title': exam['title'],
            'type': 'Exam Prep',
            'suggestedDay': 'Sunday',
            'recommendedHours': 3,
            'priorityScore': compute_priority(exam),
        })

    tasks.sort(key=lambda item: item['priorityScore'], reverse=True)
    return {'schedule': tasks[:8]}


def main():
    raw = sys.stdin.read()
    if not raw:
        print(json.dumps({'schedule': []}))
        return
    payload = json.loads(raw)
    print(json.dumps(build_schedule(payload)))


if __name__ == '__main__':
    main()
