import React, { useEffect, useState } from "react";
import "./Dashboard.css";

const API_URL = "http://127.0.0.1:5000";

function Dashboard({
  onRegisterEmployee,
  onCreateTask,
  onMyTasks,
  onEditTask,
  onEmployeeDetails,
  onEmployeeEditDelete,
  onTasks,
  onPendingTasks,
  onInProgress,
  onCompletedTasks,
  onLogout
}) {
  const [employees, setEmployees] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const employee = JSON.parse(localStorage.getItem("employee") || "{}");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [employeeResponse, taskResponse] = await Promise.all([
        fetch(`${API_URL}/api/employees/`),
        fetch(`${API_URL}/api/tasks/`)
      ]);

      if (!employeeResponse.ok || !taskResponse.ok) {
        throw new Error("Dashboard data loading failed");
      }

      const employeeData = await employeeResponse.json();
      const taskData = await taskResponse.json();

      setEmployees(
        Array.isArray(employeeData)
          ? employeeData
          : employeeData.employees || []
      );

      setTasks(
        Array.isArray(taskData)
          ? taskData
          : taskData.tasks || []
      );
    } catch (err) {
      setError(err.message || "Backend connection failed!");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const pendingCount = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const progressCount = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completedCount = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  return (
    <div className="dashboard-layout">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="sidebar-logo">
          <div className="logo-icon">E</div>
          <h2>ETMS</h2>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        <div className="sidebar-menu">

          <button className="menu-item active" onClick={loadDashboard}>
            <span>▦</span> Dashboard
          </button>

          <button className="menu-item" onClick={onEmployeeDetails}>
            <span>♙</span> Employees
          </button>

          <button className="menu-item" onClick={onTasks}>
            <span>▤</span> Tasks
          </button>

          <button className="menu-item" onClick={onMyTasks}>
            <span>☑</span> My Tasks
          </button>

          <p className="menu-heading">TASK STATUS</p>

          <button className="menu-item" onClick={onPendingTasks}>
            <span>◷</span> Pending Tasks
            <small>{pendingCount}</small>
          </button>

          <button className="menu-item" onClick={onInProgress}>
            <span>↻</span> In Progress
            <small>{progressCount}</small>
          </button>

          <button className="menu-item" onClick={onCompletedTasks}>
            <span>✓</span> Completed Tasks
            <small>{completedCount}</small>
          </button>

        </div>

        <div className="sidebar-bottom">
          <button className="menu-item" onClick={onEmployeeEditDelete}>
            ⚙ Employee Management
          </button>

          <button className="logout-button" onClick={onLogout}>
            ↪ Logout
          </button>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">

        <header className="dashboard-header">
          <div>
            <h2>Dashboard</h2>
            <p>Welcome to Employee Task Management System</p>
          </div>

          <div className="profile-info">
            <div className="profile-avatar">
              {(employee.full_name || employee.name || "U")
                .charAt(0).toUpperCase()}
            </div>

            <div>
              <strong>
                {employee.full_name || employee.name || "User"}
              </strong>
              <p>{employee.role || "Employee"}</p>
            </div>
          </div>
        </header>

        {/* WELCOME BANNER */}
        <section className="welcome-banner">
          <div>
            <h1>Welcome Back!</h1>
            <p>
              Manage your employees and tasks efficiently.
              Keep track of your team's progress.
            </p>

            <div className="banner-actions">
              <button onClick={onRegisterEmployee}>
                + Register Employee
              </button>

              <button onClick={onCreateTask}>
                + Create Task
              </button>
            </div>
          </div>

          <div className="banner-art">📊</div>
        </section>

        {/* STATISTICS */}
        <section className="stats-grid">

          <div className="stat-card">
            <div className="stat-icon purple">♙</div>
            <div>
              <p>Total Employees</p>
              <h2>{employees.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue">▤</div>
            <div>
              <p>Total Tasks</p>
              <h2>{tasks.length}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">◷</div>
            <div>
              <p>Pending Tasks</p>
              <h2>{pendingCount}</h2>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <div>
              <p>Completed Tasks</p>
              <h2>{completedCount}</h2>
            </div>
          </div>

        </section>

        {/* TASK OVERVIEW */}
        <section className="dashboard-content">

          <div className="section-header">
        
  <h2>Recent Tasks</h2>
  <p>Overview of employee tasks</p>
</div>

<button onClick={onTasks}>View All Tasks</button>
              

          {error && <p className="dashboard-error">{error}</p>}

          {loading && <p>Loading dashboard...</p>}

          <div className="tasks-table-wrapper">
            <table className="tasks-table">

              <thead>
                <tr>
                  <th>Task Title</th>
                  <th>Employee</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {tasks.length > 0 ? (
                  tasks.slice(0, 10).map((task) => (
                    <tr key={task.id}>
                      <td>{task.title}</td>

                      <td>
                        {task.employee_name ||
                          task.assigned_to ||
                          "Not Assigned"}
                      </td>

                      <td>{task.due_date || "Not Set"}</td>

                      <td>
                        <span className={`status-badge ${
                          task.status === "Completed"
                            ? "completed"
                            : task.status === "In Progress"
                            ? "in-progress"
                            : "pending"
                        }`}>
                          {task.status}
                        </span>
                      </td>

                      <td>
                        <button
                          className="edit-task-button"
                          onClick={() => onEditTask(task)}
                        >
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  !loading && (
                    <tr>
                      <td colSpan="5">No tasks available.</td>
                    </tr>
                  )
                )}
              </tbody>

            </table>
          </div>

        </section>

        <footer className="dashboard-footer">
          ETMS - Employee Task Management System
        </footer>

      </main>
    </div>
  );
}

export default Dashboard;