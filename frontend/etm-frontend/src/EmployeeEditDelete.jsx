
import React, { useEffect, useState } from "react";
import "./EmployeeEditDelete.css";

const API_URL = "http://127.0.0.1:5000";

function EmployeeEditDelete({ onBack }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    role: "Employee",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // Load Employees
  const loadEmployees = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(`${API_URL}/api/employees/`);

      if (!response.ok) {
        throw new Error("Employees load failed");
      }

      const data = await response.json();

      setEmployees(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage("Employees load failed. Check backend server.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEmployees();
  }, []);

  // Input Change
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Edit Employee
  const handleEdit = (employee) => {
    setEditingId(employee.id);

    setForm({
      full_name: employee.full_name || "",
      email: employee.email || "",
      role: employee.role || "Employee",
    });

    setMessage("");
  };

  // Update Employee
  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!editingId) return;

    setSaving(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/employees/${editingId}/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(form),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Employee update failed");
      }

      setMessage("Employee updated successfully!");
      setMessageType("success");
      setEditingId(null);

      setForm({
        full_name: "",
        email: "",
        role: "Employee",
      });

      await loadEmployees();
    } catch (error) {
      setMessage(error.message);
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  // Delete Employee
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this employee?"
    );

    if (!confirmDelete) return;

    setMessage("");

    try {
      const response = await fetch(
        `${API_URL}/api/employees/${id}/`,
        {
          method: "DELETE",
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Employee delete failed"
        );
      }

      setMessage("Employee deleted successfully!");
      setMessageType("success");

      if (editingId === id) {
        setEditingId(null);
      }

      await loadEmployees();
    } catch (error) {
      setMessage(
        error.message ||
        "Delete failed. Check backend server."
      );
      setMessageType("error");
    }
  };

  // Cancel Edit
  const handleCancel = () => {
    setEditingId(null);

    setForm({
      full_name: "",
      email: "",
      role: "Employee",
    });

    setMessage("");
  };

  return (
    <div className="employee-edit-page">

      <div className="employee-edit-header">
        <div>
          <h1>Employee Management</h1>
          <p>Edit, delete and refresh employee details</p>
        </div>

        <button
          type="button"
          className="back-dashboard-btn"
          onClick={onBack}
        >
          Back to Dashboard
        </button>
      </div>

      {message && (
        <div className={`employee-message ${messageType}`}>
          {message}
        </div>
      )}

      {/* Edit Form */}
      {editingId !== null && (
        <div className="employee-form-card">
          <h2>Edit Employee</h2>

          <form onSubmit={handleUpdate}>
            <div className="employee-form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="employee-form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="employee-form-group">
              <label>Role</label>
              <select
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="Employee">Employee</option>
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
              </select>
            </div>

            <div className="employee-form-buttons">
              <button
                type="submit"
                className="update-employee-btn"
                disabled={saving}
              >
                {saving ? "Updating..." : "Update Employee"}
              </button>

              <button
                type="button"
                className="cancel-employee-btn"
                onClick={handleCancel}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Employee List */}
      <div className="employee-table-card">

        <div className="employee-table-header">
          <h2>All Employees</h2>

          <button
            type="button"
            className="refresh-employees-btn"
            onClick={loadEmployees}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh Employees"}
          </button>
        </div>

        {loading && employees.length === 0 ? (
          <p className="employee-info">Loading employees...</p>
        ) : employees.length === 0 ? (
          <p className="employee-info">No employees found.</p>
        ) : (
          <div className="employee-table-responsive">
            <table className="employee-management-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>{employee.id}</td>
                    <td>{employee.full_name}</td>
                    <td>{employee.email}</td>
                    <td>{employee.role}</td>

                    <td className="employee-action-buttons">
                      <button
                        type="button"
                        className="edit-employee-btn"
                        onClick={() => handleEdit(employee)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="delete-employee-btn"
                        onClick={() => handleDelete(employee.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

      </div>
    </div>
  );
}

export default EmployeeEditDelete;