import React, { useEffect, useState } from "react";
import "./EditTask.css";

const API_URL = "http://127.0.0.1:5000";

function EditTask({ taskId, onBack, onTaskUpdated }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assigned_to: "",
    status: "Pending",
    due_date: ""
  });

  const [employees, setEmployees] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [taskRes, employeeRes] = await Promise.all([
          fetch(`${API_URL}/api/tasks/`),
          fetch(`${API_URL}/api/employees/`)
        ]);

        if (!taskRes.ok || !employeeRes.ok) {
          throw new Error("Unable to load data");
        }

        const tasks = await taskRes.json();
        const employeeData = await employeeRes.json();

        const selectedTask = tasks.find(
          (task) => Number(task.id) === Number(taskId)
        );

        if (!selectedTask) {
          throw new Error("Task not found");
        }

        setEmployees(employeeData);

        setFormData({
          title: selectedTask.title || "",
          description: selectedTask.description || "",
          assigned_to: selectedTask.assigned_to || "",
          status: selectedTask.status || "Pending",
          due_date: selectedTask.due_date
            ? selectedTask.due_date.substring(0, 10)
            : ""
        });
      } catch (error) {
        setMessage(error.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [taskId]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/tasks/${taskId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            ...formData,
            assigned_to: Number(formData.assigned_to)
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Task update failed");
      }

      setMessage("Task updated successfully!");

      setTimeout(() => {
        onTaskUpdated?.();
      }, 1000);

    } catch (error) {
      setMessage(error.message);
    }
  };

  if (loading) {
    return <div className="edit-task-container">Loading...</div>;
  }

  return (
    <div className="edit-task-container">
      <div className="edit-task-card">

        <h2>Edit Task</h2>
        <p>Update your task details</p>

        {message && (
          <div className="edit-message">{message}</div>
        )}

        <form onSubmit={handleSubmit}>

          <label>Task Title</label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
          />

          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
          />

          <label>Assign Employee</label>
          <select
            name="assigned_to"
            value={formData.assigned_to}
            onChange={handleChange}
            required
          >
            <option value="">Select Employee</option>

            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.full_name}
              </option>
            ))}
          </select>

          <label>Status</label>
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          <label>Due Date</label>
          <input
            type="date"
            name="due_date"
            value={formData.due_date}
            onChange={handleChange}
          />

          <div className="edit-buttons">
            <button type="submit" className="update-btn">
              Update Task
            </button>

            <button
              type="button"
              className="back-btn"
              onClick={onBack}
            >
              Back
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

export default EditTask;