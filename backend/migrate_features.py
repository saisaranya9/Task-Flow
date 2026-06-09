import sqlite3
import os

db_path = os.path.join('instance', 'tasks.db')
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # 1. Add status to tasks
    try:
        cursor.execute("ALTER TABLE tasks ADD COLUMN status VARCHAR(20) DEFAULT 'To Do';")
        print("Added status column to tasks.")
        
        # Migrate existing tasks based on 'completed' boolean
        cursor.execute("UPDATE tasks SET status = 'Done' WHERE completed = 1;")
        cursor.execute("UPDATE tasks SET status = 'To Do' WHERE completed = 0;")
        print("Migrated existing task statuses.")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e).lower():
            print("Status column already exists in tasks.")
        else:
            print(f"Error adding status to tasks: {e}")

    # 2. Create tags table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS tags (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name VARCHAR(50) NOT NULL,
        color VARCHAR(20) DEFAULT '#4f46e5',
        user_id INTEGER NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)
    );
    ''')
    print("Created tags table.")
    
    # 3. Create task_tags association table
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS task_tags (
        task_id INTEGER NOT NULL,
        tag_id INTEGER NOT NULL,
        PRIMARY KEY (task_id, tag_id),
        FOREIGN KEY(task_id) REFERENCES tasks(id),
        FOREIGN KEY(tag_id) REFERENCES tags(id)
    );
    ''')
    print("Created task_tags table.")
    
    conn.commit()
    conn.close()
    print("Feature migration complete.")
else:
    print(f"Database not found at {db_path}.")
