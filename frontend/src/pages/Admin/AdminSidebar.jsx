import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AdminSidebar = ({ collapsed, setCollapsed }) => {
  const { logOut, user } = useAuth();
  const location = useLocation();

  const navItems = [
    { name: "Dashboard", path: "/admin/dashboard", icon: "bi-speedometer2" },
    { name: "Teachers", path: "/admin/teachers", icon: "bi-person-badge" },
    { name: "Students", path: "/admin/students", icon: "bi-people" },
    { name: "Courses", path: "/admin/courses", icon: "bi-journal-bookmark" },
    { name: "Classes", path: "/admin/classes", icon: "bi-building" },
    { name: "Announcements", path: "/admin/announcements", icon: "bi-megaphone" },
  ];

  return (
    <div
      className="d-flex flex-column bg-dark text-white"
      style={{
        width: collapsed ? "80px" : "220px",
        transition: "width 0.3s",
        minHeight: "100vh",
      }}
    >
      {/* Sidebar Header */}
      <div className="d-flex justify-content-between align-items-center p-3">
        {!collapsed && <h5 className="m-0">Admin Panel</h5>}
        <button
          className="btn btn-sm btn-outline-light"
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? "☰" : "×"}
        </button>
      </div>

      {/* User Info */}
      {!collapsed && user && (
        <div className="px-3 mb-3">
          <p className="m-0 small text-muted">Welcome,</p>
          <p className="fw-bold m-0">{user.name}</p>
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
        <button className="btn btn-danger w-100 d-flex align-items-center justify-content-center" onClick={logOut}>
          <i className="bi bi-box-arrow-right me-2"></i>
          {!collapsed && "Logout"}
        </button>
      </div>

      {/* Sidebar styles */}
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

export default AdminSidebar;
