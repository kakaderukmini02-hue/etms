import React, { useEffect, useState } from "react";
import "./MyTask.css";

const API_URL = "http://127.0.0.1:5000";

function MyTasks({ onBack }) {
  const [tasks, setTasks] = useState([]);
  const [employee, setEmployee] = useState(null);
  const [message, setMessage] = useState("Loading tasks...");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("employee") || "null"
      );

      if (saved && saved.id) {
        setEmployee(saved);
      } else {
        setMessage("Please login again.");
      }
    } catch {
      setMessage("Invalid login data. Please login again.");
    }
  }, []);

  const loadMyTasks = async () => {
    if (!employee?.id) return;

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/tasks/`);

      if (!response.ok) {
        throw new Error("Tasks loading failed");
      }

      const data = await response.json();

      const myTasks = data.filter((task) => {
        return (
          Number(task.assigned_to) === Number(employee.id)
        );
      });

      setTasks(myTasks);

      if (myTasks.length === 0) {
        setMessage("No tasks assigned to you. Please check task assignment.");
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyTasks();
  }, [employee]);

  const updateStatus = async (taskId, status) => {
    try {
      const response = await fetch(
        `${API_URL}/api/tasks/${taskId}/status/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setTasks((previous) =>
        previous.map((task) =>
          Number(task.id) === Number(taskId)
            ? { ...task, status }
            : task
        )
      );

      setMessage("Task status updated successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="mytasks-container">

      <div className="mytasks-header">
        <div>
          <h2>My Tasks</h2>
          <p className="mytasks-subtitle">
            Manage your assigned tasks
          </p>
        </div>

        <div className="mytasks-actions">
          <button
            type="button"
            onClick={loadMyTasks}
            disabled={loading}
            className="mytasks-refresh-btn"
          >
            {loading ? "Refreshing..." : "Refresh Tasks"}
          </button>

          <button
            type="button"
            onClick={onBack}
            className="mytasks-back-btn"
          >
            Back to Dashboard
          </button>
        </div>
      </div>

      {employee && (
        <p className="employee-info">
          Logged in as: <strong>{employee.full_name}</strong>
          {" | ID: "}{employee.id}
        </p>
      )}

      {message && (
        <p className="mytasks-message">{message}</p>
      )}

      <div className="mytasks-list">
        {tasks.map((task) => (
          <div className="mytask-card" key={task.id}>
            <h3>{task.title}</h3>

            <p>
              <strong>Description:</strong>{" "}
              {task.description || "No description"}
            </p>

            <p>
              <strong>Due Date:</strong>{" "}
              {task.due_date || "Not set"}
            </p>

            <p>
              <strong>Status:</strong> {task.status}
            </p>

            <label>Update Status</label>

            <select
              value={task.status}
              onChange={(e) =>
                updateStatus(task.id, e.target.value)
              }
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        ))}
      </div>

    </div>
  );
}

export default MyTasks;