import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";

const UpdateStudentModal = ({ isOpen, onClose, onSave, student }) => {
  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;
  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState({
    rollNo: "",
    name: "",
    email: "",
    password: "",
  });

  // Pre-load student's data into form
  useEffect(() => {
    if (student) {
      setFormData({
        rollNo: student.rollNo || "",
        name: student.name || "",
        email: student.email || "",
        password: "",
      });
    }
  }, [student]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      alert("Please fill all required fields.");
      return;
    }

    try {
      const { rollNo, name, email, password } = formData;

      // Update student info
      const res = await axios.put(`${hostURL}/admin/update-user`,
        {
          id: student._id,   // <--- ADD THIS
          rollNo,
          name,
          email,
          password,
          role: "student"
        },
        { headers: { authToken: token } }
      );


      if (!res.data.success) throw new Error("Failed to update student.");

      const updatedStudent = { ...student, ...formData };

      onSave(updatedStudent);
      alert("Student Updated Successfully!");
      onClose();
    } catch (err) {
      showAlert(err.response?.data?.error || "Failed to update student.");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop d-flex justify-content-center align-items-center"
      style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", zIndex: 1050 }}
      onClick={onClose}
    >
      <div
        className="card p-4 shadow-lg"
        style={{ width: "430px", maxWidth: "90%", borderRadius: "16px", background: "#ffffff" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold m-0">Update Student</h4>
          <button className="btn btn-sm btn-outline-secondary rounded-circle" onClick={onClose}>✖</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Roll No</label>
            <input type="text" className="form-control rounded-pill px-3 py-2" name="rollNo" value={formData.rollNo} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Name</label>
            <input type="text" className="form-control rounded-pill px-3 py-2" name="name" value={formData.name} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Email</label>
            <input type="email" className="form-control rounded-pill px-3 py-2" name="email" value={formData.email} onChange={handleChange} />
          </div>

          <div className="mb-3">
            <label className="form-label">Password (leave blank to keep current)</label>
            <input type="password" className="form-control rounded-pill px-3 py-2" name="password" value={formData.password} onChange={handleChange} />
          </div>

          <button type="submit" className="btn w-100 text-white py-2 rounded-pill" style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", border: "none" }}>
            Update Student
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateStudentModal;
