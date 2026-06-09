import sqlite3
import os

db_path = os.path.join('instance', 'tasks.db')
if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    columns = [
        ('job_title', 'VARCHAR(120)'),
        ('department', 'VARCHAR(120)'),
        ('timezone', 'VARCHAR(50)')
    ]
    
    for col_name, col_type in columns:
        try:
            cursor.execute(f'ALTER TABLE users ADD COLUMN {col_name} {col_type};')
            print(f"Added column: {col_name}")
        except sqlite3.OperationalError as e:
            if "duplicate column name" in str(e).lower():
                print(f"Column {col_name} already exists.")
            else:
                print(f"Error adding {col_name}: {e}")
                
    conn.commit()
    conn.close()
    print("Migration complete.")
else:
    print(f"Database not found at {db_path}.")
