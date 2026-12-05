from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from database import get_db_connection
import mysql.connector

app = Flask(__name__)
CORS(app)


# HOME API
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "ETMS Backend is running!"
    })


# EMPLOYEE REGISTRATION
@app.route("/api/register/", methods=["POST"])
def register_employee():
    data = request.get_json() or {}

    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    password = data.get("password", "")
    role = data.get("role", "Employee")

    if not full_name or not email or not password:
        return jsonify({"message": "All fields are required"}), 400

    if len(password) < 6:
        return jsonify({
            "message": "Password must be at least 6 characters"
        }), 400

    hashed_password = generate_password_hash(password)

    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute(
            """
            INSERT INTO employees (full_name, email, password, role)
            VALUES (%s, %s, %s, %s)
            """,
            (full_name, email, hashed_password, role)
        )

        db.commit()
        employee_id = cursor.lastrowid

        return jsonify({
            "message": "Employee registered successfully",
            "employee": {
                "id": employee_id,
                "full_name": full_name,
                "email": email,
                "role": role
            }
        }), 201

    except mysql.connector.IntegrityError:
        if db:
            db.rollback()
        return jsonify({
            "message": "Email already registered"
        }), 409

    except mysql.connector.Error as error:
        if db:
            db.rollback()
        return jsonify({
            "message": "Database error: " + str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# EMPLOYEE LOGIN
@app.route("/api/login/", methods=["POST"])
def login_employee():
    data = request.get_json() or {}

    email = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({
            "message": "Email and password are required"
        }), 400

    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute(
            "SELECT * FROM employees WHERE email = %s",
            (email,)
        )

        employee = cursor.fetchone()

        if employee and check_password_hash(
            employee["password"], password
        ):
            return jsonify({
                "message": "Login successful",
                "employee": {
                    "id": employee["id"],
                    "full_name": employee["full_name"],
                    "email": employee["email"],
                    "role": employee["role"]
                }
            }), 200

        return jsonify({
            "message": "Invalid email or password"
        }), 401

    except mysql.connector.Error as error:
        return jsonify({
            "message": "Database error: " + str(error)
        }), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# GET ALL EMPLOYEES
@app.route("/api/employees/", methods=["GET"])
def get_employees():
    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT id, full_name, email, role
            FROM employees
            ORDER BY id DESC
            """
        )

        employees = cursor.fetchall()
        return jsonify(employees), 200

    except mysql.connector.Error as error:
        return jsonify({"message": str(error)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# UPDATE EMPLOYEE
@app.route("/api/employees/<int:employee_id>/", methods=["PUT"])
def update_employee(employee_id):
    data = request.get_json() or {}

    full_name = data.get("full_name", "").strip()
    email = data.get("email", "").strip().lower()
    role = data.get("role", "Employee")

    if not full_name or not email:
        return jsonify({
            "message": "Name and email are required"
        }), 400

    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute(
            """
            UPDATE employees
            SET full_name=%s, email=%s, role=%s
            WHERE id=%s
            """,
            (full_name, email, role, employee_id)
        )

        if cursor.rowcount == 0:
            check_cursor = db.cursor()
            check_cursor.execute(
                "SELECT id FROM employees WHERE id=%s",
                (employee_id,)
            )
            exists = check_cursor.fetchone()
            check_cursor.close()

            if not exists:
                return jsonify({
                    "message": "Employee not found"
                }), 404

        db.commit()

        return jsonify({
            "message": "Employee updated successfully"
        }), 200

    except mysql.connector.IntegrityError:
        if db:
            db.rollback()
        return jsonify({
            "message": "Email already registered"
        }), 409

    except mysql.connector.Error as error:
        if db:
            db.rollback()
        return jsonify({"message": str(error)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# DELETE EMPLOYEE
@app.route("/api/employees/<int:employee_id>/", methods=["DELETE"])
def delete_employee(employee_id):
    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute(
            "DELETE FROM employees WHERE id=%s",
            (employee_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "message": "Employee not found"
            }), 404

        db.commit()

        return jsonify({
            "message": "Employee deleted successfully"
        }), 200

    except mysql.connector.IntegrityError:
        if db:
            db.rollback()
        return jsonify({
            "message": "Employee has assigned tasks. Reassign or delete those tasks first."
        }), 409

    except mysql.connector.Error as error:
        if db:
            db.rollback()
        return jsonify({"message": str(error)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# CREATE TASK
@app.route("/api/tasks/", methods=["POST"])
def create_task():
    data = request.get_json() or {}

    title = data.get("title", "").strip()
    description = data.get("description", "")
    assigned_to = data.get("assigned_to") or None
    due_date = data.get("due_date") or None

    if not title:
        return jsonify({
            "message": "Task title is required"
        }), 400

    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute(
            """
            INSERT INTO tasks (title, description, assigned_to, due_date)
            VALUES (%s, %s, %s, %s)
            """,
            (title, description, assigned_to, due_date)
        )

        db.commit()

        return jsonify({
            "message": "Task created successfully",
            "task_id": cursor.lastrowid
        }), 201

    except mysql.connector.Error as error:
        if db:
            db.rollback()
        return jsonify({"message": str(error)}), 400

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# GET ALL TASKS
@app.route("/api/tasks/", methods=["GET"])
def get_tasks():
    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor(dictionary=True)

        cursor.execute(
            """
            SELECT tasks.*, employees.full_name AS employee_name
            FROM tasks
            LEFT JOIN employees ON tasks.assigned_to = employees.id
            ORDER BY tasks.id DESC
            """
        )

        tasks = cursor.fetchall()

        for task in tasks:
            if task["due_date"]:
                task["due_date"] = task["due_date"].isoformat()

            if task["created_at"]:
                task["created_at"] = task["created_at"].isoformat()

        return jsonify(tasks), 200

    except mysql.connector.Error as error:
        return jsonify({"message": str(error)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# UPDATE TASK
@app.route("/api/tasks/<int:task_id>/", methods=["PUT"])
def update_task(task_id):
    data = request.get_json() or {}

    title = data.get("title", "").strip()
    description = data.get("description", "")
    assigned_to = data.get("assigned_to") or None
    status = data.get("status", "Pending")
    due_date = data.get("due_date") or None

    allowed_statuses = [
        "Pending",
        "In Progress",
        "Completed"
    ]

    if not title:
        return jsonify({
            "message": "Task title is required"
        }), 400

    if status not in allowed_statuses:
        return jsonify({
            "message": "Invalid task status"
        }), 400

    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute(
            """
            UPDATE tasks
            SET title=%s,
                description=%s,
                assigned_to=%s,
                status=%s,
                due_date=%s
            WHERE id=%s
            """,
            (title, description, assigned_to, status, due_date, task_id)
        )

        if cursor.rowcount == 0:
            check_cursor = db.cursor()
            check_cursor.execute(
                "SELECT id FROM tasks WHERE id=%s",
                (task_id,)
            )
            exists = check_cursor.fetchone()
            check_cursor.close()

            if not exists:
                return jsonify({
                    "message": "Task not found"
                }), 404

        db.commit()

        return jsonify({
            "message": "Task updated successfully"
        }), 200

    except mysql.connector.Error as error:
        if db:
            db.rollback()
        return jsonify({"message": str(error)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# UPDATE TASK STATUS
@app.route("/api/tasks/<int:task_id>/status/", methods=["PATCH"])
def update_task_status(task_id):
    data = request.get_json() or {}
    status = data.get("status")

    allowed_statuses = [
        "Pending",
        "In Progress",
        "Completed"
    ]

    if status not in allowed_statuses:
        return jsonify({
            "message": "Invalid task status"
        }), 400

    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute(
            "UPDATE tasks SET status=%s WHERE id=%s",
            (status, task_id)
        )

        if cursor.rowcount == 0:
            check_cursor = db.cursor()
            check_cursor.execute(
                "SELECT id FROM tasks WHERE id=%s",
                (task_id,)
            )
            exists = check_cursor.fetchone()
            check_cursor.close()

            if not exists:
                return jsonify({
                    "message": "Task not found"
                }), 404

        db.commit()

        return jsonify({
            "message": "Task status updated successfully"
        }), 200

    except mysql.connector.Error as error:
        if db:
            db.rollback()
        return jsonify({"message": str(error)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


# DELETE TASK
@app.route("/api/tasks/<int:task_id>/", methods=["DELETE"])
def delete_task(task_id):
    db = None
    cursor = None

    try:
        db = get_db_connection()
        cursor = db.cursor()

        cursor.execute(
            "DELETE FROM tasks WHERE id=%s",
            (task_id,)
        )

        if cursor.rowcount == 0:
            return jsonify({
                "message": "Task not found"
            }), 404

        db.commit()

        return jsonify({
            "message": "Task deleted successfully"
        }), 200

    except mysql.connector.Error as error:
        if db:
            db.rollback()
        return jsonify({"message": str(error)}), 500

    finally:
        if cursor:
            cursor.close()
        if db and db.is_connected():
            db.close()


if __name__ == "__main__":
    app.run(debug=True, port=5000)