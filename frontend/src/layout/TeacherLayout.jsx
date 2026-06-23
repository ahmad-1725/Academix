import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import TeacherSidebar from "../pages/Teacher/TeacherSidebar";
import Navbar from "../components/Navbar";

const TeacherLayout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="d-flex">
      {/* Sidebar */}
      <TeacherSidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main Content */}
      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          marginLeft: collapsed ? "80px" : "220px",
          transition: "margin-left 0.3s",
          minHeight: "100vh",
          background: "#f8f9fa",
        }}
      >
        {/* Top Navbar */}
        <Navbar collapsed={collapsed} toggleSidebar={() => setCollapsed(!collapsed)} />

        {/* Page Content */}
        <div className="p-4 flex-grow-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default TeacherLayout;
