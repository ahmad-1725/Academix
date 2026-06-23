import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";

const UpdateTeacherModal = ({ isOpen, onClose, onSave, teacher }) => {
  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;
  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  // Pre-fill form when teacher prop changes
  useEffect(() => {
    if (teacher) {
      setFormData({
        name: teacher.name || "",
        email: teacher.email || "",
        password: "", // don't prefill password for security
      });
    }
  }, [teacher]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      showAlert({ message: "Name and Email are required." });
      return;
    }

    try {
      const payload = {
        id: teacher._id,   // <--- REQUIRED FIELD
        name: formData.name,
        email: formData.email,
        role: "teacher"
      };

      // Include password only if user entered a new one
      if (formData.password) {
        payload.password = formData.password;
      }

      const response = await axios.put(
        `${hostURL}/admin/update-user`, // assuming backend endpoint
        payload,
        { headers: { authToken: token } }
      );

      if (response.data.success) {
        const updatedTeacher = { ...teacher, ...response.data.user, ...formData };
        alert("Teacher updated successfully!" );
        onSave(updatedTeacher);
        onClose();
      } else {
        showAlert({ message: response.data.message || "Failed to update teacher." });
      }
    } catch (error) {
      console.error("Error updating teacher:", error);
      const errorMessage = error.response?.data?.message || "Server error. Failed to update teacher.";
      showAlert({ message: errorMessage });
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop d-flex justify-content-center align-items-center"
      style={{
        position: "fixed",
        top: 0, left: 0, right: 0, bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 1050,
      }}
    >
      <div
        className="card p-4 shadow-lg"
        style={{
          width: "430px",
          maxWidth: "90%",
          borderRadius: "16px",
          background: "#ffffff",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold m-0">Update Teacher</h4>
          <button
            className="btn btn-sm btn-outline-secondary rounded-circle"
            onClick={onClose}
          >
            ✖
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control rounded-pill px-3 py-2"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter teacher name"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control rounded-pill px-3 py-2"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Password (leave blank to keep current)</label>
            <input
              type="password"
              className="form-control rounded-pill px-3 py-2"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter new password"
            />
          </div>

          <button
            type="submit"
            className="btn w-100 text-white py-2 rounded-pill"
            style={{
              background: "linear-gradient(135deg, #667eea, #764ba2)",
              border: "none",
            }}
          >
            Update Teacher
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateTeacherModal;
