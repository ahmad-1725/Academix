import { useState, useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";

const AddCourseModal = ({ isOpen, onClose, onAdd }) => {
  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;
  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [formData, setFormData] = useState({
    courseCode: "",
    title: "",
    description: "",
    credit: "",
    classId: "",
    teacherId: "",
  });

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  useEffect(() => {
    if (!isOpen) return;

    const fetchData = async () => {
      try {
        const classRes = await axios.get(`${hostURL}/admin/classes`, {
          headers: { authToken: token },
        });

        const teacherRes = await axios.get(`${hostURL}/admin/users`, {
          params: { role: "teacher" },
          headers: { authToken: token },
        });

        setClasses(classRes.data.classes || []);
        setTeachers(teacherRes.data.users || []);
      } catch (error) {
        alert("Failed to load class/teacher data.");
      }
    };

    fetchData();
  }, [isOpen, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { courseCode, title, description, classId, teacherId } = formData;

    if (!courseCode || !title || !classId || !teacherId) {
      showAlert("Please fill all required fields.");
      return;
    }

    try {
      const response = await axios.post(
        `${hostURL}/admin/create-course`,
        {
          courseCode,
          title,
          description,
          classId,
          teacherId,
        },
        { headers: { authToken: token } }
      );

      if (response.data.success) {
        onAdd(response.data.course);
        alert("Course Added Successfully!");

        setFormData({
          courseCode: "",
          title: "",
          description: "",
          credit: "",
          classId: "",
          teacherId: "",
        });

        onClose();
      } else {
        showAlert(response.data.message || "Failed to add course.");
      }
    } catch (error) {
      console.error("Error adding course:", error);
      showAlert(error.response?.data?.error || "Server error.");
    }
  };


  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop d-flex justify-content-center align-items-center"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 1050,
        padding: "10px"
      }}
    >
      <div
        className="card shadow-lg"
        style={{
          width: "100%",
          maxWidth: "450px",
          maxHeight: "90vh",    // important
          overflowY: "auto",    // important
          borderRadius: "16px",
          background: "#ffffff",
          padding: "24px",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold m-0">Add New Course</h4>
          <button className="btn btn-sm rounded-circle" onClick={onClose}>
            ✖
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Course Code *</label>
            <input
              type="text"
              className="form-control rounded-pill px-3 py-2"
              name="courseCode"
              value={formData.courseCode}
              onChange={handleChange}
              placeholder="e.g. IT-121"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Course Title *</label>
            <input
              type="text"
              className="form-control rounded-pill px-3 py-2"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Discrete Structures"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <input
              type="text"
              className="form-control rounded-pill px-3 py-2"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Short description"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Credit Hours *</label>
            <input
              type="number"
              className="form-control rounded-pill px-3 py-2"
              name="credit"
              value={formData.credit}
              onChange={handleChange}
              placeholder="3"
            />
          </div>

          {/* Class Dropdown */}
          <div className="mb-3">
            <label className="form-label">Class *</label>
            <select
              name="classId"
              className="form-control rounded-pill px-3 py-2"
              value={formData.classId}
              onChange={handleChange}
            >
              <option value="">Select Class</option>
              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.className}
                </option>
              ))}
            </select>
          </div>

          {/* Teacher Dropdown */}
          <div className="mb-3">
            <label className="form-label">Teacher *</label>
            <select
              name="teacherId"
              className="form-control rounded-pill px-3 py-2"
              value={formData.teacherId}
              onChange={handleChange}
            >
              <option value="">Select Teacher</option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn w-100 text-white py-2 rounded-pill"
            style={{
              background: "linear-gradient(135deg, #667eea, #764ba2)",
              border: "none",
            }}
          >
            Add Course
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddCourseModal;
