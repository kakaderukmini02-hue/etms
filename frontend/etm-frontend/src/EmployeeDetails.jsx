import React, { useEffect, useState } from "react";
import "./EmployeeDetails.css";

const API_URL = "http://127.0.0.1:5000";

function EmployeeDetails({ onBack }) {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/employees/`)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to load employees");
        }
        return response.json();
      })
      .then((data) => {
        setEmployees(data);
      })
      .catch((error) => {
        setMessage(error.message);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="employee-details-container">
      <div className="employee-details-header">
        <div>
          <h2>Employee Details</h2>
          <p>View all registered employees</p>
        </div>

        <button className="employee-back-btn" onClick={onBack}>
          Back to Dashboard
        </button>
      </div>

      <div className="employee-count-card">
        <h3>Total Employees</h3>
        <h1>{employees.length}</h1>
      </div>

      {loading && <p>Loading employees...</p>}

      {message && <p className="employee-error">{message}</p>}

      {!loading && !message && employees.length === 0 && (
        <p>No employees found.</p>
      )}

      {!loading && employees.length > 0 && (
        <div className="employee-details-grid">
          {employees.map((employee) => (
            <div className="employee-details-card" key={employee.id}>
              <div className="employee-avatar">👤</div>

              <h3>{employee.full_name}</h3>

              <p>
                <strong>Employee ID:</strong> {employee.id}
              </p>

              <p>
                <strong>Email:</strong> {employee.email}
              </p>

              <p>
                <strong>Role:</strong> {employee.role}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EmployeeDetails;