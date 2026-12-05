import React, { useEffect, useState } from "react";
import "./PendingTasks.css";

const API_URL = "http://127.0.0.1:5000";

function PendingTasks({ onBack, onEditTask }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loadTasks = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/tasks/`);

      if (!response.ok) {
        throw new Error("Pending tasks loading failed");
      }

      const data = await response.json();
      const allTasks = Array.isArray(data)
        ? data
        : data.tasks || [];

      const filteredTasks = allTasks.filter(
        (task) => task.status === "Pending"
      );

      setTasks(filteredTasks);

      if (filteredTasks.length === 0) {
        setMessage("No Pending Tasks Found.");
      }
    } catch (error) {
      setMessage(error.message || "Backend connection failed!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const updateStatus = async (taskId, status) => {
    try {
      const response = await fetch(
        `${API_URL}/api/tasks/${taskId}/status/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Status update failed");
      }

      setMessage("Task status updated successfully!");
      await loadTasks();

    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="pending-page">

      {/* HEADER */}
      <div className="pending-header">
        <div>
          <h1>Pending Tasks</h1>
          <p>Manage all pending employee tasks</p>
        </div>

        <div className="pending-buttons">
          <button
            onClick={loadTasks}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Tasks"}
          </button>

          <button onClick={onBack}>
            Back to Dashboard
          </button>
        </div>
      </div>

      {/* TASK COUNT */}
      <div className="pending-count">
        Total Pending Tasks: {tasks.length}
      </div>

      {/* MESSAGE */}
      {message && (
        <p className="pending-message">{message}</p>
      )}

      {/* TASK LIST */}
      <div className="pending-list">

        {tasks.map((task) => (
          <div className="pending-card" key={task.id}>

            <h3>{task.title}</h3>

            <p>
              <strong>Description:</strong>{" "}
              {task.description || "No description"}
            </p>

            <p>
              <strong>Employee:</strong>{" "}
              {task.employee_name ||
                task.assigned_to ||
                "Not assigned"}
            </p>

            <p>
              <strong>Due Date:</strong>{" "}
              {task.due_date || "Not set"}
            </p>

            <p>
              <strong>Status:</strong> {task.status}
            </p>

            <label>Change Status</label>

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

            {onEditTask && (
              <button
                className="pending-edit-button"
                onClick={() => onEditTask(task)}
              >
                Edit Task
              </button>
            )}

          </div>
        ))}

      </div>

    </div>
  );
}

export default PendingTasks;