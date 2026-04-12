from flask import Flask, jsonify, request
from flask_cors import CORS
import sqlite3
import random

app = Flask(__name__)
# Enable CORS to allow the HTML files to fetch data seamlessly
CORS(app)

DB_PATH = 'C:/Users/ASUS/Downloads/TESTINGCODE/PythonAcademicPortal/backend/academic.db'

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    
    # Create tables with extended Profile fields
    c.execute('''CREATE TABLE IF NOT EXISTS student (
        id INTEGER PRIMARY KEY, 
        name TEXT, cgpa REAL, program TEXT, 
        profile_pic TEXT, email TEXT, phone TEXT, bio TEXT
    )''')
    c.execute('''CREATE TABLE IF NOT EXISTS attendance (id INTEGER PRIMARY KEY, subject TEXT, attended INTEGER, total INTEGER)''')
    c.execute('''CREATE TABLE IF NOT EXISTS marks (id INTEGER PRIMARY KEY, subject TEXT, obtained INTEGER, max_marks INTEGER)''')
    c.execute('''CREATE TABLE IF NOT EXISTS announcements (id INTEGER PRIMARY KEY, title TEXT, content TEXT, date TEXT)''')
    
    # Insert Jonathan John Demo Data
    c.execute("SELECT COUNT(*) FROM student")
    if c.fetchone()[0] == 0:
        c.execute('''INSERT INTO student (name, cgpa, program, profile_pic, email, phone, bio) 
                     VALUES ('JONATHAN JOHN', 8.75, 'B.Sc Computer Science', 
                     'https://ui-avatars.com/api/?name=Jonathan+John&background=0B2447&color=fff&size=200', 
                     'jonathan.john@university.edu', '+1 (555) 123-4567', 'Dedicated senior focusing on advanced algorithms.')''')
        
        subjects = ['Theory Of Computation', 'Data Communication Networks', 'Design And Analysis Of Algorithms', 'Web Technologies']
        for sub in subjects:
            total = 40
            attended = random.randint(28, 38)
            c.execute("INSERT INTO attendance (subject, attended, total) VALUES (?, ?, ?)", (sub, attended, total))
            
            max_m = 100
            obtained = random.randint(65, 95)
            c.execute("INSERT INTO marks (subject, obtained, max_marks) VALUES (?, ?, ?)", (sub, obtained, max_m))
            
        c.execute("INSERT INTO announcements (title, content, date) VALUES ('Internal Assessments', 'Internal assessments for all core subjects will commence on the 15th April 2026. Please prepare accordingly.', '2026-04-05')")
        c.execute("INSERT INTO announcements (title, content, date) VALUES ('Library System Upgrade', 'The central library systems will undergo maintenance. Renew your books before April 20th.', '2026-04-02')")
        c.execute("INSERT INTO announcements (title, content, date) VALUES ('Annual AI Hackathon 2026', 'Registration is now open for the Annual Campus AI Hackathon! Cash prizes up to $5000.', '2026-04-01')")

    conn.commit()
    conn.close()

init_db()

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

@app.route('/api/dashboard')
def dashboard():
    conn = get_db()
    student = dict(conn.execute("SELECT * FROM student LIMIT 1").fetchone())
    att = conn.execute("SELECT sum(attended) as a, sum(total) as t FROM attendance").fetchone()
    overall_att = round((att['a'] / att['t']) * 100, 1) if att['t'] > 0 else 0
    announcements = [dict(row) for row in conn.execute("SELECT * FROM announcements ORDER BY date DESC LIMIT 2").fetchall()]
    conn.close()
    
    return jsonify({
        "student": student,
        "overall_attendance": overall_att,
        "recent_announcements": announcements
    })

@app.route('/api/attendance')
def attendance():
    conn = get_db()
    records = [dict(row) for row in conn.execute("SELECT * FROM attendance").fetchall()]
    conn.close()
    for r in records:
        r['percentage'] = round((r['attended'] / r['total']) * 100, 1)
    return jsonify(records)

@app.route('/api/marks')
def marks():
    conn = get_db()
    records = [dict(row) for row in conn.execute("SELECT * FROM marks").fetchall()]
    conn.close()
    return jsonify(records)

@app.route('/api/announcements')
def announcements():
    conn = get_db()
    records = [dict(row) for row in conn.execute("SELECT * FROM announcements ORDER BY date DESC").fetchall()]
    conn.close()
    return jsonify(records)

@app.route('/api/student/update', methods=['POST'])
def update_profile():
    data = request.json
    conn = get_db()
    conn.execute('''UPDATE student 
                    SET email = ?, phone = ?, bio = ?, profile_pic = ?
                    WHERE id = 1''', 
                 (data.get('email'), data.get('phone'), data.get('bio'), data.get('profile_pic')))
    conn.commit()
    conn.close()
    return jsonify({"success": True, "message": "Profile updated!"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
