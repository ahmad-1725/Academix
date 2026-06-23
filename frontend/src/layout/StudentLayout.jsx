import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import StudentSidebar from "../pages/Student/StudentSidebar";
import Navbar from "../components/Navbar";

const StudentLayout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <StudentSidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main content area */}
      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          marginLeft: collapsed ? "80px" : "220px",
          transition: "margin-left 0.3s",
          minHeight: "100vh",
          background: "#f8f9fa",
        }}
      >
        {/* Navbar */}
        <Navbar collapsed={collapsed} toggleSidebar={() => setCollapsed(!collapsed)} />

        {/* Page content */}
        <div className="p-4 flex-grow-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default StudentLayout;
