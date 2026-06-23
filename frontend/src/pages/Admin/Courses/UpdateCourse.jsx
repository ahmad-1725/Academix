import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import axios from "axios";

const UpdateCourseModal = ({ isOpen, onClose, onSave, course }) => {
  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;
  const { token } = useAuth();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    teacherId: "",
    classId: ""
  });

  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);

  // Populate formData when course changes
  useEffect(() => {
    if (course) {
      setFormData({
        title: course.title || "",
        description: course.description || "",
        teacherId: course.taughtBy?._id || "",
        classId: course.classId?._id || ""
      });
    }
  }, [course]);

  // Fetch teachers and classes
  useEffect(() => {
    if (!isOpen) return; // only fetch when modal is open
    const fetchData = async () => {
      try {
        const [teacherRes, classRes] = await Promise.all([
          axios.get(`${hostURL}/admin/users`, {
            params: { role: "teacher" },
            headers: { authToken: token }
          }),
          axios.get(`${hostURL}/admin/classes`, {
            headers: { authToken: token }
          })
        ]);

        setTeachers(teacherRes.data.users || []);
        setClasses(classRes.data.classes || []);
      } catch (err) {
        console.error("Failed to fetch teachers or classes", err);
      }
    };
    fetchData();
  }, [isOpen, token]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!course?._id) {
      alert("Course data is missing.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        teacherId: formData.teacherId || undefined,
        classId: formData.classId || undefined
      };

      const res = await axios.put(
        `${hostURL}/admin/update-course/${course._id}`,
        payload,
        { headers: { authToken: token } }
      );

      if (res.data.success) {
        onSave(res.data.course); // backend returns course
        onClose();
      } else {
        alert(res.data.error || "Failed to update course");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.error || "Failed to update course");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;
  if (!course) return null; // safeguard against undefined course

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
        zIndex: 1050
      }}
      onClick={onClose}
    >
      <div
        className="card p-4 shadow-lg"
        style={{ width: "430px", maxWidth: "90%", borderRadius: "16px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between mb-3">
          <h4 className="fw-bold">Update Course</h4>
          <button className="btn btn-sm btn-outline-secondary rounded-circle" onClick={onClose}>✖</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Course Title</label>
            <input
              type="text"
              name="title"
              className="form-control rounded-pill px-3 py-2"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Description</label>
            <textarea
              name="description"
              className="form-control px-3 py-2"
              style={{ borderRadius: "12px" }}
              value={formData.description}
              onChange={handleChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Class</label>
            <select
              name="classId"
              value={formData.classId}
              className="form-select rounded-pill px-3 py-2"
              onChange={handleChange}
            >
              <option value="">Select Class</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>{c.className}</option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Teacher</label>
            <select
              name="teacherId"
              value={formData.teacherId}
              className="form-select rounded-pill px-3 py-2"
              onChange={handleChange}
            >
              <option value="">Select Teacher</option>
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>{t.name}</option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn w-100 text-white py-2 rounded-pill"
            style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", border: "none" }}
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Course"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateCourseModal;
