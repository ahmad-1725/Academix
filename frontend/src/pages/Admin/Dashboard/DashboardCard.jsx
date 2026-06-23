import React from "react";

const DashboardCard = ({ icon, title, value, color }) => {
  return (
    <div className="col-md-3">
      <div className="card shadow-sm border-0 text-center py-4 hover-card" style={{ borderRadius: "16px", transition: "0.3s", cursor: "default" }}>
        <div className="fs-1 mb-2" style={{ color: color }}>{icon}</div>
        <h5 className="fw-bold">{title}</h5>
        <p className="fs-3 fw-bold mb-0">{value}</p>
      </div>

      <style>{`
        .hover-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 20px rgba(0,0,0,0.15);
        }
      `}</style>
    </div>
  );
};

export default DashboardCard;
