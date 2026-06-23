import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import { useAlert } from "../../../context/AlertContext";
import axios from "axios";

const AddStudentToClassModal = ({ isOpen, onClose, classData, onUpdate }) => {
  const { token } = useAuth();
  const { showAlert } = useAlert();
  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  const [students, setStudents] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [loading, setLoading] = useState(false);

  // Fetch all students when modal opens
  useEffect(() => {
    if (!isOpen) return;

    const fetchStudents = async () => {
      try {
        const res = await axios.get(`${hostURL}/admin/users`, {
          params: { role: "student" },
          headers: { authToken: token },
        });
        setStudents(res.data.users || []);

        // Pre-check students already in the class
        const existingIds = classData.students.map((s) => s._id || s); // handle populated vs ObjectId
        setSelectedIds(existingIds);
      } catch (err) {
        showAlert({ message: "Failed to fetch students" });
      }
    };

    fetchStudents();
  }, [isOpen, token, showAlert, classData]);

  if (!isOpen) return null;

  const handleCheckboxChange = (id) => {
    // Prevent unchecking already assigned students
    if (classData.students.some((s) => (s._id || s) === id)) return;

    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newIds = selectedIds.filter(
      (id) => !classData.students.some((s) => (s._id || s) === id)
    );

    if (newIds.length === 0) {
      showAlert({ message: "No new students selected" });
      return;
    }

    setLoading(true);
    try {
      // Merge old students with new ones
      const allStudentIds = [
        ...classData.students.map((s) => s._id || s),
        ...newIds
      ];

      const res = await axios.put(
        `${hostURL}/admin/update-class/${classData._id}`,
        { studentIds: allStudentIds },
        { headers: { authToken: token } }
      );

      if (res.data.success) {
        onUpdate(res.data.class); // now contains populated students
        onClose();
      } else {
        showAlert({ message: res.data.error || "Failed to add students" });
      }
    } catch (err) {
      showAlert({ message: err.response?.data?.error || "Failed to add students" });
    } finally {
      setLoading(false);
    }
  };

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
        style={{ width: "430px", maxWidth: "90%", borderRadius: "16px" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-bold m-0">Add Students to {classData.className}</h4>
          <button className="btn btn-sm btn-outline-secondary rounded-circle" onClick={onClose}>✖</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-3" style={{ maxHeight: "300px", overflowY: "auto" }}>
            {students.map((s) => {
              const isAlreadyInClass = classData.students.some((stu) => (stu._id || stu) === s._id);
              return (
                <div className="form-check" key={s._id}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`student-${s._id}`}
                    checked={selectedIds.includes(s._id)}
                    onChange={() => handleCheckboxChange(s._id)}
                    disabled={isAlreadyInClass} // prevent unchecking
                  />
                  <label className="form-check-label" htmlFor={`student-${s._id}`}>
                    {s.name} ({s.rollNo}) {isAlreadyInClass ? "(Already in class)" : ""}
                  </label>
                </div>
              );
            })}
          </div>

          <button
            type="submit"
            className="btn w-100 text-white py-2 rounded-pill"
            style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", border: "none" }}
            disabled={loading}
          >
            {loading ? "Adding..." : "Add Students"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AddStudentToClassModal;
