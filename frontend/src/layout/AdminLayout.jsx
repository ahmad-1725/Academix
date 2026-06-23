import Navbar from "../components/Navbar";
import AdminSidebar from "../pages/Admin/AdminSidebar";
import { Outlet } from "react-router-dom";
import { useState } from "react";

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="d-flex" style={{ minHeight: "100vh" }}>
      {/* Sidebar */}
      <AdminSidebar collapsed={collapsed} setCollapsed={setCollapsed} />

      {/* Main content */}
      <div
        className="flex-grow-1 d-flex flex-column"
        style={{
          transition: "margin-left 0.3s",
        }}
      >
        <Navbar collapsed={collapsed} toggleSidebar={() => setCollapsed(!collapsed)} />
        <div className="container py-4 flex-grow-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
