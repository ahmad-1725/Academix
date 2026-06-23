import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

const CreateAssignment = () => {
  const { token } = useAuth();
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title.trim() || !dueDate) {
      setError("Title and Due Date are required.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // ✅ FIXED ENDPOINT (matches backend)
      const res = await axios.post(
        `${hostURL}/teacher/courses/${courseId}/assignments`,
        {
          title,
          description,
          dueDate,
        },
        {
          headers: { authToken: token },
        }
      );

      if (res.data.success) {
        setSuccess("Assignment created successfully!");

        setTimeout(() => {
          navigate(`/teacher/courses/${courseId}`);
        }, 900);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to create assignment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4">
      {/* Header */}
      <div className="mb-5 p-4 shadow-sm rounded-3 bg-light">
        <h1 className="fw-bold display-6 mb-2">Create Assignment</h1>
        <p className="text-muted">
          Fill in the details below to create a new assignment for this course.
        </p>
      </div>

      {/* Back Link */}
      <Link to={`/teacher/courses/${courseId}`} className="btn btn-outline-secondary mb-4">
        ← Back to Course
      </Link>

      {/* Form Card */}
      <div className="card shadow-sm border-0 p-4">
        <form onSubmit={handleSubmit}>
          {error && <p className="text-danger mb-3">{error}</p>}
          {success && <p className="text-success mb-3">{success}</p>}

          {/* Title */}
          <div className="mb-3">
            <label className="form-label fw-semibold">Assignment Title</label>
            <input
              type="text"
              className="form-control shadow-sm"
              placeholder="Enter assignment title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          {/* Description */}
          <div className="mb-3">
            <label className="form-label fw-semibold">Description</label>
            <textarea
              className="form-control shadow-sm"
              rows="4"
              placeholder="Describe the assignment (optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>

          {/* Due Date */}
          <div className="mb-4">
            <label className="form-label fw-semibold">Due Date</label>
            <input
              type="date"
              className="form-control shadow-sm"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </div>

          {/* Submit Button */}
          <button type="submit" className="btn btn-primary w-100" disabled={loading}>
            {loading ? "Creating..." : "Create Assignment"}
          </button>
        </form>
      </div>

      {/* Custom UI CSS */}
      <style>{`
        .display-6 {
          font-size: 2.5rem;
        }
        .hover-shadow:hover {
          transform: translateY(-4px);
          box-shadow: 0 0.75rem 1.5rem rgba(0,0,0,0.15);
          transition: all 0.3s ease;
        }
        .form-control {
          border-radius: 0.5rem;
        }
      `}</style>
    </div>
  );
};

export default CreateAssignment;
