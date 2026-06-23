import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";

const UpdateClassModal = ({ isOpen, onClose, onSave, classData }) => {
  const { token } = useAuth();
  const { showAlert } = useAlert();

  const [form, setForm] = useState({
    className: "",
    teacherId: "",
    studentIds: []
  });

  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!isOpen) return;

    const fetchData = async () => {
      try {
        const [teacherRes, studentRes] = await Promise.all([
          axios.get(`${hostURL}/admin/users`, { params: { role: "teacher" }, headers: { authToken: token } }),
          axios.get(`${hostURL}/admin/users`, { params: { role: "student" }, headers: { authToken: token } }),
        ]);

        setTeachers(teacherRes.data.users || []);
        setStudents(studentRes.data.users || []);

        if (classData) {
          setForm({
            className: classData.className || "",
            teacherId: classData.teacher?._id || "",
            studentIds: Array.isArray(classData.students) ? classData.students.map(s => s._id) : []
          });
        }
      } catch (err) {
        showAlert({ message: "Failed to load teachers or students" });
      }
    };

    fetchData();
  }, [isOpen, token, classData, showAlert]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleStudentToggle = (id) => {
    setForm((prev) => ({
      ...prev,
      studentIds: prev.studentIds.includes(id)
        ? prev.studentIds.filter(sid => sid !== id)
        : [...prev.studentIds, id]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    if (!form.className || !form.teacherId) {
      showAlert({ message: "Please fill in required fields." });
      setLoading(false);
      return;
    }

    try {
      const res = await axios.put(
        `${hostURL}/admin/update-class/${classData._id}`,
        {
          className: form.className,
          teacherId: form.teacherId,
          studentIds: form.studentIds
        },
        { headers: { authToken: token } }
      );

      if (res.data.success) {
        onSave(res.data.class); // populated students & teacher
        onClose();
      } else {
        showAlert({ message: res.data.error || "Failed to update class." });
      }
    } catch (err) {
      showAlert({ message: err.response?.data?.error || "Failed to update class." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop d-flex justify-content-center align-items-center"
      style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, background: "rgba(0,0,0,0.5)", zIndex: 1050 }}
      onClick={onClose}
    >
      <div
        className="card p-4 shadow-lg"
        style={{ width: "430px", maxWidth: "90%", borderRadius: "16px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold m-0">Update Class</h4>
          <button className="btn btn-sm btn-outline-secondary rounded-circle" onClick={onClose}>✖</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label">Class Name *</label>
            <input
              type="text"
              className="form-control rounded-pill px-3 py-2"
              name="className"
              value={form.className}
              onChange={handleChange}
              placeholder="e.g. BSCS"
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Class Teacher *</label>
            <select
              className="form-select rounded-pill px-3 py-2"
              name="teacherId"
              value={form.teacherId}
              onChange={handleChange}
              required
            >
              <option value="">Select Teacher</option>
              {teachers.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
            </select>
          </div>

          <div className="mb-3" style={{ maxHeight: "200px", overflowY: "auto" }}>
            <label className="form-label">Students</label>
            {students.map(s => (
              <div className="form-check" key={s._id}>
                <input
                  type="checkbox"
                  className="form-check-input"
                  id={`student-${s._id}`}
                  checked={form.studentIds.includes(s._id)}
                  onChange={() => handleStudentToggle(s._id)}
                />
                <label className="form-check-label" htmlFor={`student-${s._id}`}>
                  {s.name} ({s.rollNo})
                </label>
              </div>
            ))}
          </div>

          <button
            type="submit"
            className="btn text-white w-100 py-2 rounded-pill"
            style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", border: "none" }}
            disabled={loading}
          >
            {loading ? "Updating..." : "Update Class"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default UpdateClassModal;
