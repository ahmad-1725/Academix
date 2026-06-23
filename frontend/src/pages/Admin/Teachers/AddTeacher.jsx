import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";

const AddTeacherModal = ({ isOpen, onClose, onAdd }) => {

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password } = formData;

    // Client-side validation for required fields
    if (!name || !email || !password) {
      showAlert("Please fill all required fields.");
      return;
    }

    try {
      // API call to create a new user (teacher role)
      const response = await axios.post(
        `${hostURL}/admin/create-user`,
        { name, email, password, role: "teacher" },
        { headers: { authToken: token } }
      );


      if (response.data.success) {
        const newTeacher = { ...response.data.user };

        // Pass new teacher data to parent component
        onAdd(newTeacher);
        alert("Teacher Added Successfully!");

        // Reset form and close modal
        setFormData({ name: "", email: "", password: "" });
        onClose();
      } else {
        showAlert(response.data.message || "Failed to add teacher due to server issue.");
      }

    } catch (error) {
      console.error("Error adding teacher:", error);
      const errorMessage = error.response?.data?.message || "Failed to add teacher. Please check the server status.";
      showAlert(errorMessage);
    }
  };

  // If Modal isn't open, return null
  if (!isOpen) return null;

  // Render the modal backdrop and content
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
          <h4 className="fw-bold m-0">Add New Teacher</h4>
          <button
            className="btn btn-sm btn-outline-secondary rounded-circle"
            onClick={onClose}
          >
            ✖
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {/* Note: Roll No field is omitted for teachers */}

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
            <label className="form-label">Password</label>
            <input
              type="password"
              className="form-control rounded-pill px-3 py-2"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
              required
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
            Add Teacher
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddTeacherModal;