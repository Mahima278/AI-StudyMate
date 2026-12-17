import sqlite3

conn = sqlite3.connect("studymate.db")
cursor = conn.cursor()

# Students table
cursor.execute("""
CREATE TABLE IF NOT EXISTS students (
    id INTEGER PRIMARY KEY,
    name TEXT,
    points INTEGER DEFAULT 0,
    streak INTEGER DEFAULT 0,
    badge TEXT DEFAULT 'Beginner',
    email TEXT UNIQUE,
    password TEXT,
    last_study_date TEXT
)
""")

# Add missing columns safely for an existing database
columns = {
    "email": "TEXT",
    "password": "TEXT",
    "streak": "INTEGER DEFAULT 0",
    "badge": "TEXT DEFAULT 'Beginner'",
    "last_study_date": "TEXT"
}

for column, definition in columns.items():
    try:
        cursor.execute(
            f"ALTER TABLE students ADD COLUMN {column} {definition}"
        )
    except sqlite3.OperationalError:
        pass

# Planner table
cursor.execute("""
CREATE TABLE IF NOT EXISTS planner (
    id INTEGER PRIMARY KEY,
    task TEXT
)
""")

# Add student_id to existing planner table if needed
try:
    cursor.execute(
        "ALTER TABLE planner ADD COLUMN student_id INTEGER"
    )
except sqlite3.OperationalError:
    pass

# Add completed column to existing planner table
try:
    cursor.execute(
        "ALTER TABLE planner ADD COLUMN completed INTEGER DEFAULT 0"
    )
except sqlite3.OperationalError:
    pass



conn.commit()
conn.close()

print("Database created successfully! 🎉")