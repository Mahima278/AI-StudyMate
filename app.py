
from flask import Flask, render_template, request, jsonify, session
from werkzeug.security import generate_password_hash, check_password_hash
import sqlite3
from datetime import date, timedelta
from nlp import get_answer, summarize_pdf, client
from pypdf import PdfReader
import io


app = Flask(__name__)
app.secret_key = "studymate-secret-key-2026"


# ===============================
# HOME
# ===============================

@app.route("/")
def home():
    return render_template("index.html")


# ===============================
# REGISTER
# ===============================

@app.route("/register", methods=["POST"])
def register():

    data = request.get_json()

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not name or not email or not password:
        return jsonify({
            "message": "Please fill all fields 😊"
        }), 400

    hashed_password = generate_password_hash(password)

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    try:
        cursor.execute("""
            INSERT INTO students (name, email, password)
            VALUES (?, ?, ?)
        """, (name, email, hashed_password))

        conn.commit()

    except sqlite3.IntegrityError:
        conn.close()

        return jsonify({
            "message": "This email is already registered. Please login instead. ❌"
        }), 400

    conn.close()

    return jsonify({
        "message": "Registration successful! 🎉"
    })


# ===============================
# LOGIN
# ===============================

@app.route("/login", methods=["POST"])
def login():

    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, name, password
        FROM students
        WHERE email = ?
    """, (email,))

    student = cursor.fetchone()
    conn.close()

    if student and check_password_hash(student[2], password):

        session["student_id"] = student[0]
        session["student_name"] = student[1]

        return jsonify({
            "message": "Login successful! 🎉",
            "name": student[1]
        })

    return jsonify({
        "message": "Invalid email or password ❌"
    }), 401


# ===============================
# TEST DATABASE
# ===============================

@app.route("/test-db")
def test_db():

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    cursor.execute("SELECT name FROM students")
    data = cursor.fetchall()

    conn.close()

    return f"Database connected! Students: {data}"


# ===============================
# GAMIFICATION
# ===============================

@app.route("/gamification")
def gamification():

    if "student_id" not in session:
        return jsonify({
            "message": "Please login first."
        }), 401

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT points, streak, badge
        FROM students
        WHERE id = ?
    """, (session["student_id"],))

    student = cursor.fetchone()
    conn.close()

    if not student:
        return jsonify({
            "message": "Student not found."
        }), 404

    points = student[0]

    if points >= 200:
        badge = "Study Master"
    elif points >= 100:
        badge = "Pro Learner"
    elif points >= 50:
        badge = "Learner"
    else:
        badge = "Beginner"

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE students
        SET badge = ?
        WHERE id = ?
    """, (badge, session["student_id"]))

    conn.commit()
    conn.close()

    return jsonify({
        "points": points,
        "streak": student[1],
        "badge": badge
    })


# ===============================
# ADD STUDY TASK + POINTS + STREAK
# ===============================

@app.route("/add-points", methods=["POST"])
def add_points():

    if "student_id" not in session:
        return jsonify({
            "message": "Please login first."
        }), 401

    today = date.today()
    today_string = today.isoformat()

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    cursor.execute("""
        SELECT points, streak, last_study_date
        FROM students
        WHERE id = ?
    """, (session["student_id"],))

    student = cursor.fetchone()

    if not student:
        conn.close()

        return jsonify({
            "message": "Student not found."
        }), 404

    points = student[0]
    streak = student[1]
    last_study_date = student[2]

    # STREAK LOGIC

    if last_study_date == today_string:
        new_streak = streak

    elif last_study_date == (today - timedelta(days=1)).isoformat():
        new_streak = streak + 1

    else:
        new_streak = 1

    # ADD POINTS

    new_points = points + 10

    # BADGE

    if new_points >= 200:
        badge = "Study Master"
    elif new_points >= 100:
        badge = "Pro Learner"
    elif new_points >= 50:
        badge = "Learner"
    else:
        badge = "Beginner"

    # SAVE DATA

    cursor.execute("""
        UPDATE students
        SET points = ?,
            streak = ?,
            badge = ?,
            last_study_date = ?
        WHERE id = ?
    """, (
        new_points,
        new_streak,
        badge,
        today_string,
        session["student_id"]
    ))

    conn.commit()
    conn.close()

    return jsonify({
        "points": new_points,
        "streak": new_streak,
        "badge": badge
    })
    

@app.route("/add-task", methods=["POST"])
def add_task():
    if "student_id" not in session:
        return jsonify({"message": "Please login first."}), 401

    data = request.get_json(silent=True) or {}
    task = data.get("task", "").strip()

    if not task:
        return jsonify({"message": "Please enter a study topic."}), 400

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    cursor.execute("""
        INSERT INTO planner (task, student_id)
        VALUES (?, ?)
    """, (task, session["student_id"]))

    task_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return jsonify({
        "id": task_id,
        "task": task,
        "message": "Task saved successfully!"
    })

@app.route("/get-tasks", methods=["GET"])
def get_tasks():
    if "student_id" not in session:
        return jsonify({"message": "Please login first."}), 401

    conn = sqlite3.connect("studymate.db")
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()

    cursor.execute("""
        SELECT id, task, completed
FROM planner
WHERE student_id = ?
ORDER BY id DESC
    """, (session["student_id"],))

    tasks = [
    {
        "id": row["id"],
        "task": row["task"],
        "completed": row["completed"]
    }
    for row in cursor.fetchall()
]

    conn.close()

    return jsonify({"tasks": tasks})

    conn.commit()
    conn.close()

    return jsonify({
        "id": task_id,
        "task": task,
        "message": "Task saved successfully!"
    })

# Mark a study task as completed
@app.route("/complete-task", methods=["POST"])
def complete_task():
    if "student_id" not in session:
        return jsonify({"message": "Please login first."}), 401

    data = request.get_json(silent=True) or {}
    task_id = data.get("task_id")

    if not task_id:
        return jsonify({"message": "Task ID is required."}), 400

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    cursor.execute("""
        UPDATE planner
        SET completed = 1
        WHERE id = ? AND student_id = ?
    """, (task_id, session["student_id"]))

    updated = cursor.rowcount
    conn.commit()
    conn.close()

    if not updated:
        return jsonify({"message": "Task not found."}), 404

    return jsonify({"message": "Task completed! 🎉"})


# Delete a study task
@app.route("/delete-task", methods=["POST"])
def delete_task():
    if "student_id" not in session:
        return jsonify({"message": "Please login first."}), 401

    data = request.get_json(silent=True) or {}
    task_id = data.get("task_id")

    if not task_id:
        return jsonify({"message": "Task ID is required."}), 400

    conn = sqlite3.connect("studymate.db")
    cursor = conn.cursor()

    cursor.execute("""
        DELETE FROM planner
        WHERE id = ? AND student_id = ?
    """, (task_id, session["student_id"]))

    deleted = cursor.rowcount
    conn.commit()
    conn.close()

    if not deleted:
        return jsonify({"message": "Task not found."}), 404

    return jsonify({"message": "Task deleted successfully!"})



# ===============================
# READ PDF NOTES
# ===============================

@app.route("/read-pdf", methods=["POST"])
def read_pdf():

    if "file" not in request.files:
        return jsonify({
            "message": "Please upload a PDF file."
        }), 400

    pdf_file = request.files["file"]

    if not pdf_file.filename:
        return jsonify({
            "message": "Please select a PDF file."
        }), 400

    if not pdf_file.filename.lower().endswith(".pdf"):
        return jsonify({
            "message": "Please upload a PDF file only."
        }), 400

    try:
        pdf = PdfReader(io.BytesIO(pdf_file.read()))

        if pdf.is_encrypted:
            return jsonify({
                "message": "This PDF is password-protected. Please upload an unlocked PDF."
            }), 400

        text = "\n".join(
            page.extract_text() or ""
            for page in pdf.pages
        )

        if not text.strip():
            return jsonify({
                "message": "No readable text found. This may be a scanned PDF."
            }), 400
            
        language = request.form.get("language", "English")
        print("Selected PDF summary language:", language)

        summary = summarize_pdf(text, language)
        return jsonify({
            "message": "PDF uploaded and summarized successfully! 🎉",
            "text": text,
            "summary": summary
        })


    except Exception:
        return jsonify({
            "message": "Could not read this PDF. Please try another file."
        }), 400


# ===============================
# AI ASSISTANT
# ===============================

@app.route("/ask-ai", methods=["POST"])
def ask_ai():

    data = request.get_json()

    question = data.get("question", "")

    answer = get_answer(question)

    return jsonify({
        "answer": answer
    })


# ===============================
# GENERATE FLASHCARD
# ===============================

@app.route("/generate-flashcard", methods=["POST"])
def generate_flashcard():

    data = request.get_json()

    subject = data.get("subject", "").strip()
    topic = data.get("topic", "").strip()

    if not subject or not topic:
        return jsonify({
            "message": "Please select a subject and enter a topic 😊"
        }), 400

    question = get_answer(
        f"Create ONE short quiz-style flashcard question about {topic} "
        f"in {subject} for a BCA student. "
        "Output ONLY one question. Do not provide its answer."
    )

    answer = get_answer(
        f"Answer this question: {question}. "
        f"Topic: {topic}. Subject: {subject}. "
        "Give ONLY a short answer in 1-2 simple sentences, "
        "maximum 25 words. Do not repeat the question. "
        "No introduction or extra explanation."
    )

    return jsonify({
        "question": question.strip(),
        "answer": answer.strip()
    })
    
# ===============================
# AI TOPIC-BASED QUIZ
# ===============================

@app.route("/generate-quiz", methods=["POST"])
def generate_quiz():
    from flask import request, jsonify
    import json

    data = request.get_json(silent=True) or {}
    topic = data.get("topic", "").strip()
    difficulty = data.get("difficulty", "Easy")

    if not topic:
        return jsonify({"message": "Please enter a topic."}), 400

    if difficulty not in ["Easy", "Medium", "Hard"]:
        return jsonify({"message": "Invalid difficulty level."}), 400

    prompt = f"""
Create exactly 10 multiple-choice quiz questions for students.

Topic: {topic}
Difficulty: {difficulty}

Requirements:
- Create exactly 10 questions.
- Each question must have 4 options.
- Exactly one option must be correct.
- Include a short explanation for each correct answer.
- Return ONLY valid JSON, without Markdown or code fences.

Use this structure:
{{
  "questions": [
    {{
      "question": "Question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "answer": 0,
      "explanation": "Short explanation"
    }}
  ]
}}

The answer must be the zero-based index of the correct option.
"""

    try:
        response = client.models.generate_content(
            model="gemini-3.1-flash-lite",
            contents=prompt
        )

        result_text = response.text.strip()
        result_text = result_text.replace("```json", "")
        result_text = result_text.replace("```", "").strip()

        quiz_data = json.loads(result_text)
        questions = quiz_data.get("questions", [])

        if len(questions) != 10:
            return jsonify({
                "message": "AI did not generate 10 questions. Please try again."
            }), 502

        for q in questions:
            if (
                not isinstance(q, dict)
                or not isinstance(q.get("question"), str)
                or not isinstance(q.get("options"), list)
                or len(q["options"]) != 4
                or not all(isinstance(option, str) for option in q["options"])
                or type(q.get("answer")) is not int
                or not 0 <= q["answer"] < 4
                or not isinstance(q.get("explanation"), str)
            ):
                return jsonify({
                    "message": "AI returned an invalid quiz. Please try again."
                }), 502

        return jsonify({"questions": questions})

    except Exception as e:
        print("Quiz generation error:", e)
        return jsonify({
            "message": "Could not generate the quiz. Please try again."
        }), 500


# ===============================
# RUN APPLICATION
# ===============================

if __name__ == "__main__":
    app.run(debug=True)
