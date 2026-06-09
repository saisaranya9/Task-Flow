import sqlite3
import os

db_path = os.path.join('instance', 'tasks.db')
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    try:
        cursor.execute('ALTER TABLE tasks ADD COLUMN due_date DATETIME;')
        conn.commit()
        print("Migration successful: due_date added to tasks table.")
    except sqlite3.OperationalError as e:
        if "duplicate column name" in str(e).lower():
            print("Column due_date already exists.")
        else:
            print(f"Error during migration: {e}")
    conn.close()
else:
    print(f"Database not found at {db_path}. Assuming it will be created with due_date.")
