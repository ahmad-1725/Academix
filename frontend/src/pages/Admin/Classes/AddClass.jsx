import { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";

const AddClassModal = ({ isOpen, onClose, onAdd }) => {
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

  // Fetch teachers and students for dropdowns when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const fetchData = async () => {
      try {
        const teacherRes = await axios.get(`${hostURL}/admin/users`, {
          params: { role: "teacher" },
          headers: { authToken: token },
        });

        const studentRes = await axios.get(`${hostURL}/admin/users`, {
          params: { role: "student" },
          headers: { authToken: token },
        });

        setTeachers(teacherRes.data.users || []);
        setStudents(studentRes.data.users || []);
      } catch (err) {
        showAlert({ message: "Failed to load teachers or students" });
      }
    };

    fetchData();
  }, [isOpen, token]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value, options } = e.target;

    if (name === "studentIds") {
      // Handle multi-select
      const selected = Array.from(options)
        .filter((o) => o.selected)
        .map((o) => o.value);
      setForm({ ...form, [name]: selected });
    } else {
      setForm({ ...form, [name]: value });
    }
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
      const res = await axios.post(
        `${hostURL}/admin/create-class`,
        {
          className: form.className,
          teacherId: form.teacherId,
          studentIds: form.studentIds
        },
        { headers: { authToken: token } }
      );

      if (res.data.success) {
        onAdd(res.data.createdClass); // Update parent state
        onClose();
        setForm({ className: "", teacherId: "", studentIds: [] });
      }
    } catch (err) {
      showAlert({ message: err.response?.data?.error || "Failed to create class" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="modal-backdrop d-flex justify-content-center align-items-center"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: "rgba(0,0,0,0.5)",
        zIndex: 1050
      }}
      onClick={onClose}
    >
      <div
        className="card p-4 shadow-lg"
        style={{ width: "430px", maxWidth: "90%", borderRadius: "16px" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold m-0">Add Class</h4>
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
              {teachers.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="mb-3">
            <label className="form-label">Students</label>
            <select
              className="form-select rounded-pill px-3 py-2"
              name="studentIds"
              value={form.studentIds}
              onChange={handleChange}
              multiple
            >
              {students.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
            <small className="text-muted">
              Hold Ctrl (Cmd on Mac) to select multiple students
            </small>
          </div>

          <button
            type="submit"
            className="btn text-white w-100 py-2 rounded-pill"
            style={{
              background: "linear-gradient(135deg, #667eea, #764ba2)",
              border: "none"
            }}
            disabled={loading}
          >
            {loading ? "Adding..." : "Add Class"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddClassModal;
