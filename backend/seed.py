from app import app, db
from models import User, Task, Tag
from datetime import datetime, timedelta
import random
import sys

def seed_data(target_username):
    with app.app_context():
        # 1. Find the specific user
        user = User.query.filter_by(username=target_username).first()
        if not user:
            print(f"Error: User '{target_username}' not found. Please provide an existing username.")
            return
        
        print(f"Seeding data for user: {target_username}")

        # 2. Define some tags
        tag_names = [("Urgent", "#ef4444"), ("Feature", "#3b82f6"), ("Bug", "#f59e0b"), ("Design", "#8b5cf6"), ("Marketing", "#10b981")]
        db_tags = []
        for name, color in tag_names:
            tag = Tag.query.filter_by(name=name, user_id=user.id).first()
            if not tag:
                tag = Tag(name=name, color=color, user_id=user.id)
                db.session.add(tag)
            db_tags.append(tag)
        db.session.commit()

        # 3. Create 15 varied tasks to demonstrate Kanban, Tags, and Pagination
        statuses = ["To Do", "In Progress", "Done"]
        priorities = ["Low", "Medium", "High"]
        
        sample_tasks = [
            {
                "title": "Design the new landing page",
                "desc": "## Landing Page\nWe need to create a **high-converting** landing page.\n- Hero section\n- Testimonials\n- Call to action",
                "tags": [db_tags[3], db_tags[4]]
            },
            {
                "title": "Fix login crash on mobile",
                "desc": "Users are reporting a crash when logging in via iOS Safari. Please investigate the token parser.",
                "tags": [db_tags[2], db_tags[0]]
            },
            {
                "title": "Implement WebSockets for live chat",
                "desc": "Use `Socket.io` to add real-time typing indicators.",
                "tags": [db_tags[1]]
            },
            {
                "title": "Write API documentation",
                "desc": "Document the `POST /tasks` and `GET /user` endpoints using Swagger.",
                "tags": []
            },
            {
                "title": "Update dependencies",
                "desc": "Run `npm update` and fix any breaking changes in React 18.",
                "tags": []
            }
        ]

        # Generate 15 tasks by repeating/tweaking the samples
        print("Seeding tasks...")
        for i in range(15):
            sample = sample_tasks[i % len(sample_tasks)]
            status = random.choice(statuses)
            
            task = Task(
                title=f"{sample['title']} (Task {i+1})",
                description=sample['desc'],
                priority=random.choice(priorities),
                status=status,
                completed=(status == 'Done'),
                due_date=datetime.utcnow() + timedelta(days=random.randint(-5, 15)),
                user_id=user.id
            )
            
            # Attach tags
            for tag in sample['tags']:
                task.tags.append(tag)
                
            db.session.add(task)
            
        db.session.commit()
        print(f"Successfully seeded 15 test tasks for '{target_username}'!")

if __name__ == '__main__':
    target_user = sys.argv[1] if len(sys.argv) > 1 else 'testuser'
    seed_data(target_user)
