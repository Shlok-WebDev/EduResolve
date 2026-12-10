import "./App.css";
import React from "react";
import {
  HashRouter as Router,
  Link,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";
import Login from "./components/Login";
import StudentDashboard from "./components/StudentDashboard";
import AdministratorDashboard from "./components/AdministratorDashboard";
import CellDashboard from "./components/CellDashboard";

function Dashboard() {
  const location = useLocation();
  const role = location.state?.role || localStorage.getItem("eduresolve-role") || "student";
  if (role === "student") {
    return <StudentDashboard identifier={location.state?.identifier} />;
  }
  if (role === "admin") {
    return <AdministratorDashboard identifier={location.state?.identifier} />;
  }
  if (role === "cell") {
    return <CellDashboard identifier={location.state?.identifier} />;
  }
  const title = {
    student: "Student Dashboard",
    cell: "Cell Personnel Dashboard",
    admin: "Administrator Dashboard",
  }[role];

  return (
    <main className="dashboard-placeholder">
      <h1>{title}</h1>
      <p>Your EduResolve dashboard is ready for the next implementation step.</p>
      <Link to="/login">Back to login</Link>
    </main>
  );
}

function App() {
  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
