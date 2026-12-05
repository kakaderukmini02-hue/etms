import React, { useEffect, useState } from "react";
import "./CreateTask.css";

const API_URL = "http://127.0.0.1:5000";

function CreateTask({ onTaskCreated, onBack }) {
  const [form, setForm] = useState({
    title: "",
    description: "",
    assigned_to: "",
    due_date: ""
  });

  const [employees, setEmployees] = useState([]);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`${API_URL}/api/employees/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load employees");
        }
        return response.json();
      })
      .then((data) => setEmployees(data))
      .catch(() => {
        setMessage("Employees load झाले नाहीत. Backend तपासा.");
      });
  }, []);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setSuccess(false);
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/tasks/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: form.title.trim(),
          description: form.description.trim(),
          assigned_to: form.assigned_to
            ? Number(form.assigned_to)
            : null,
          due_date: form.due_date || null
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task create failed!");
      }

      setMessage("Task created successfully!");
      setSuccess(true);

      setForm({
        title: "",
        description: "",
        assigned_to: "",
        due_date: ""
      });

      if (onTaskCreated) {
        onTaskCreated(data);
      }
    } catch (error) {
      setMessage(error.message || "Backend connection failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-task-page">
      <div className="create-task-card">
        <h2>Create New Task</h2>
        <p className="task-subtitle">
          Assign a new task to an employee
        </p>

        <form onSubmit={handleSubmit}>
            {message && (
  <p className={success ? "task-success" : "task-error"}>
    {message}
  </p>
)}
          <label>Task Title</label>
          <input
            type="text"
            name="title"
            placeholder="Enter task title"
            value={form.title}
            onChange={handleChange}
            required
          />

          <label>Task Description</label>
          <textarea
            name="description"
            placeholder="Enter task description"
            value={form.description}
            onChange={handleChange}
            rows="4"
          />

          <label>Assign Employee</label>
          <select
            name="assigned_to"
            value={form.assigned_to}
            onChange={handleChange}
          >
            <option value="">Select Employee (Optional)</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.full_name} - {employee.email}
              </option>
            ))}
          </select>

          <label>Due Date</label>
          <input
            type="date"
            name="due_date"
            value={form.due_date}
            onChange={handleChange}
          />

          {message && (
            <p className={success ? "task-success" : "task-error"}>
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Task"}
          </button>

          {onBack && (
            <button
              type="button"
              className="task-back-button"
              onClick={onBack}
            >
              Back
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

export default CreateTask;