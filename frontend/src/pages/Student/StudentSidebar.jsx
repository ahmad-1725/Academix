import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

const StudentSidebar = ({ collapsed, setCollapsed }) => {
  const { logOut, token } = useAuth();
  const location = useLocation();

  const [student, setStudent] = useState(null);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        const studentRes = await axios.post(
          `${hostURL}/auth/profile`,
          {},
          { headers: { authToken: token } }
        );
        setStudent(studentRes.data.user || null);
      } catch (error) {
        console.error("Failed to load user:", error);
      }
    };

    fetchData();
  }, [token]);

  const navItems = [
    { name: "Dashboard", path: "/student/dashboard", icon: "bi-speedometer2" },
    { name: "My Courses", path: "/student/courses", icon: "bi-journal-bookmark" },
    { name: "My Classes", path: "/student/classes", icon: "bi-people" },
    { name: "My Assignments", path: "/student/assignments", icon: "bi-journal-bookmark" },
    { name: "Announcements", path: "/student/announcements", icon: "bi-megaphone" },
    // { name: "Settings", path: "/student/settings", icon: "bi-gear" },
  ];

  return (
    <div
      className="d-flex flex-column bg-dark text-white"
      style={{
        width: collapsed ? "80px" : "220px",
        transition: "width 0.3s",
        minHeight: "100vh",
        position: "fixed",
      }}
    >
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center p-3">
        {!collapsed && <h5 className="m-0">Student View</h5>}
        <button
          className="btn btn-sm btn-outline-light"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? "☰" : "×"}
        </button>
      </div>

      {/* User Info */}
      {!collapsed && student && (
        <div className="px-3 mb-3">
          <p className="m-0 small text">Welcome,</p>
          <p className="fw-bold m-0">{student.name}</p>
        </div>
      )}

      {/* Navigation */}
      <ul className="nav nav-pills flex-column mb-auto px-2">
        {navItems.map((item) => (
          <li key={item.path} className="nav-item mb-2">
            <Link
              to={item.path}
              className={`nav-link text-white d-flex align-items-center ${
                location.pathname === item.path ? "active bg-primary" : ""
              }`}
              style={{ borderRadius: "8px" }}
            >
              <i className={`bi ${item.icon} me-2 fs-5`}></i>
              {!collapsed && item.name}
            </Link>
          </li>
        ))}
      </ul>

      {/* Logout */}
      <div className="mt-auto p-3">
        <button
          className="btn btn-danger w-100 d-flex align-items-center justify-content-center"
          onClick={logOut}
        >
          <i className="bi bi-box-arrow-right me-2"></i>
          {!collapsed && "Logout"}
        </button>
      </div>

      <style>{`
        .nav-link.active {
          font-weight: 600;
        }
        .nav-link i {
          min-width: 24px;
          text-align: center;
        }
      `}</style>
    </div>
  );
};

export default StudentSidebar;
