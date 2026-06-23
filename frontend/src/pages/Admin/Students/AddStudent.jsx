import { useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";

const AddStudentModal = ({ isOpen, onClose, onAdd }) => {

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState({
    rollNo: "",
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
    const { rollNo, name, email, password } = formData;
    if (!rollNo || !name || !email || !password) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await axios.post(
        `${hostURL}/admin/create-user`,
        { rollNo, name, email, password, role: "student" }, // body
        {
          headers: { authToken: token }  // header
        }
      );

      if (response.data.success) {
        const newStudent = { ...response.data.user};

        // Pass new student data to parent
        onAdd(newStudent);
        alert("Student Added Successfully!");
        // Reset form
        setFormData({ rollNo: "", name: "", email: "", password: "" });
        onClose();
      }

    } catch (error) {
      showAlert("Failed to add student.");
    }
  };

  //if Modal isnt open return Null
  if (!isOpen) return null;

  //else return Modal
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
          <h4 className="fw-bold m-0">Add New Student</h4>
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
            <label className="form-label">Roll No</label>
            <input
              type="text"
              className="form-control rounded-pill px-3 py-2"
              name="rollNo"
              value={formData.rollNo}
              onChange={handleChange}
              placeholder="Enter student roll no"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control rounded-pill px-3 py-2"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter student name"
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
            Add Student
          </button>
        </form>
      </div>
    </div>

  );
};

export default AddStudentModal;
