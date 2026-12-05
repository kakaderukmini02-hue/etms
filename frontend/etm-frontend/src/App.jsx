import React, { useState } from "react";
import "./App.css";

import Dashboard from "./Dashboard";
import Login from "./Login";
import Registration from "./Registration";
import CreateTask from "./CreateTask";
import MyTasks from "./MyTask";
import EditTask from "./EditTask";
import EmployeeDetails from "./EmployeeDetails";
import EmployeeEditDelete from "./EmployeeEditDelete";

import Tasks from "./Tasks";
import PendingTasks from "./PendingTasks";
import InProgress from "./InProgress";
import CompletedTasks from "./CompletedTasks";

function App() {
  const [currentPage, setCurrentPage] = useState("login");

  // LOGIN SUCCESS
  const handleLoginSuccess = (data) => {
    const employee = data?.employee || data;

    localStorage.setItem("employee", JSON.stringify(employee));

    // Login झाल्यावर Dashboard उघडेल
    setCurrentPage("dashboard");
  };

  // LOGOUT
  const handleLogout = () => {
    localStorage.removeItem("employee");
    localStorage.removeItem("editTaskId");
    setCurrentPage("login");
  };

  // EDIT TASK
  const handleEditTask = (task) => {
    const taskId = typeof task === "object" ? task.id : task;

    localStorage.setItem("editTaskId", taskId);
    setCurrentPage("editTask");
  };

  // TASK UPDATED
  const handleTaskUpdated = () => {
    localStorage.removeItem("editTaskId");
    setCurrentPage("dashboard");
  };

  // BACK TO DASHBOARD
  const handleBack = () => {
    setCurrentPage("dashboard");
  };

  return (
    <div className="app-container">

      {/* LOGIN */}
      {currentPage === "login" && (
        <Login
          onRegister={() => setCurrentPage("registration")}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {/* REGISTRATION */}
      {currentPage === "registration" && (
        <Registration
          onSubmit={() => setCurrentPage("login")}
          onGoToLogin={() => setCurrentPage("login")}
        />
      )}

      {/* DASHBOARD */}
      {currentPage === "dashboard" && (
        <Dashboard
          onRegisterEmployee={() => setCurrentPage("registration")}
          onCreateTask={() => setCurrentPage("createTask")}
          onMyTasks={() => setCurrentPage("myTasks")}
          onEditTask={handleEditTask}
          onEmployeeDetails={() => setCurrentPage("employeeDetails")}
          onEmployeeEditDelete={() => setCurrentPage("employeeEditDelete")}

          onTasks={() => setCurrentPage("tasks")}
          onPendingTasks={() => setCurrentPage("pendingTasks")}
          onInProgress={() => setCurrentPage("inProgress")}
          onCompletedTasks={() => setCurrentPage("completedTasks")}

          onLogout={handleLogout}
        />
      )}

      {/* CREATE TASK */}
      {currentPage === "createTask" && (
        <CreateTask
          onTaskCreated={handleBack}
          onBack={handleBack}
        />
      )}

      {/* MY TASKS */}
      {currentPage === "myTasks" && (
        <MyTasks onBack={handleBack} />
      )}

      {/* ALL TASKS */}
      {currentPage === "tasks" && (
        <Tasks
          onBack={handleBack}
          onEditTask={handleEditTask}
        />
      )}

      {/* PENDING TASKS */}
      {currentPage === "pendingTasks" && (
        <PendingTasks
          onBack={handleBack}
          onEditTask={handleEditTask}
        />
      )}

      {/* IN PROGRESS */}
      {currentPage === "inProgress" && (
        <InProgress
          onBack={handleBack}
          onEditTask={handleEditTask}
        />
      )}

      {/* COMPLETED TASKS */}
      {currentPage === "completedTasks" && (
        <CompletedTasks
          onBack={handleBack}
          onEditTask={handleEditTask}
        />
      )}

      {/* EDIT TASK */}
      {currentPage === "editTask" && (
        <EditTask
          taskId={localStorage.getItem("editTaskId")}
          onBack={handleBack}
          onTaskUpdated={handleTaskUpdated}
        />
      )}

      {/* EMPLOYEE DETAILS */}
      {currentPage === "employeeDetails" && (
        <EmployeeDetails onBack={handleBack} />
      )}

      {/* EMPLOYEE EDIT DELETE */}
      {currentPage === "employeeEditDelete" && (
        <EmployeeEditDelete onBack={handleBack} />
      )}

    </div>
  );
}

export default App;