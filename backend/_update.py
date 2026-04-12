import sqlite3

DB_PATH = 'C:/Users/ASUS/Downloads/TESTINGCODE/PythonAcademicPortal/backend/academic.db'

def update_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()

    # Update CGPA to 9.43 for the first student
    c.execute("UPDATE student SET cgpa = 9.43")

    # Update Attendance to exactly 95%
    # We set 'attended' to 38 out of 'total' 40 for all subjects.
    c.execute("UPDATE attendance SET attended = 38")

    conn.commit()
    conn.close()
    print("Database successfully updated.")

if __name__ == "__main__":
    update_db()
