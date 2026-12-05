import React, { useEffect, useState } from "react";
import "./InProgress.css";

const API_URL = "http://127.0.0.1:5000";

function InProgress({ onBack, onEditTask }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const loadTasks = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/tasks/`);

      if (!response.ok) {
        throw new Error("Tasks loading failed");
      }

      const data = await response.json();
      const allTasks = Array.isArray(data) ? data : data.tasks || [];

      const filteredTasks = allTasks.filter(
        (task) => task.status === "In Progress"
      );

      setTasks(filteredTasks);

      if (filteredTasks.length === 0) {
        setMessage("No In Progress tasks found.");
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
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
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
    <div className="inprogress-page">
      <div className="inprogress-header">
        <div>
          <h1>In Progress Tasks</h1>
          <p>Manage all tasks currently in progress</p>
        </div>

        <div className="inprogress-buttons">
          <button
            type="button"
            onClick={loadTasks}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Tasks"}
          </button>

          <button type="button" onClick={onBack}>
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="inprogress-count">
        Total In Progress Tasks: {tasks.length}
      </div>

      {message && (
        <p className="inprogress-message">{message}</p>
      )}

      <div className="inprogress-list">
        {tasks.map((task) => (
          <div className="inprogress-card" key={task.id}>
            <h3>{task.title}</h3>

            <p>
              <strong>Description:</strong>{" "}
              {task.description || "No description"}
            </p>

            <p>
              <strong>Employee:</strong>{" "}
              {task.employee_name || task.assigned_to || "Not assigned"}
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
                 
                 <button
  type="button"
  onClick={() => {
    if (onBack) {
      onBack();
    }
  }}
>
  Back to Dashboard
</button>

            {onEditTask && (
              <button
                type="button"
                className="inprogress-edit"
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

export default InProgress;