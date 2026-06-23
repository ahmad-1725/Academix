import React from "react";

const ViewStudentsModal = ({ isOpen, onClose, students }) => {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop d-flex justify-content-center align-items-center"
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 1050
      }}
      onClick={onClose}
    >
      <div
        className="card p-4 shadow-lg"
        style={{
          width: "450px",
          maxHeight: "80vh",
          overflowY: "auto",
          borderRadius: "16px"
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold m-0">Students ({students.length})</h4>
          <button className="btn btn-sm btn-outline-secondary rounded-circle" onClick={onClose}>
            ✖
          </button>
        </div>

        {students.length === 0 ? (
          <p className="text-muted">No students in this class.</p>
        ) : (
          <ul className="list-group">
            {students.map((stu) => (
              <li key={stu._id} className="list-group-item">
                {stu.name}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ViewStudentsModal;
