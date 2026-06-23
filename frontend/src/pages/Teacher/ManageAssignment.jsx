import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";

const ManageAssignment = () => {
  const { token } = useAuth();
  const { assignmentId } = useParams();

  const [assignment, setAssignment] = useState(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [editMode, setEditMode] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [gradeData, setGradeData] = useState({ grade: "", feedback: "" });

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token || !assignmentId) return;

    const fetchAssignment = async () => {
      try {
        const res = await axios.get(
          `${hostURL}/teacher/assignments/${assignmentId}`,
          { headers: { authToken: token } }
        );

        if (!res.data.assignment) {
          setError("Assignment not found.");
          return;
        }

        setAssignment(res.data.assignment);
        setTitle(res.data.assignment.title);
        setDescription(res.data.assignment.description);
        setDueDate(res.data.assignment.dueDate?.substring(0, 10));
      } catch (err) {
        console.error(err);
        setError("Failed to load assignment.");
      } finally {
        setLoading(false);
      }
    };

    fetchAssignment();
  }, [token, assignmentId]);

  const handleUpdate = async () => {
    try {
      const res = await axios.put(
        `${hostURL}/teacher/assignment/${assignmentId}`,
        { title, description, dueDate },
        { headers: { authToken: token } }
      );

      if (res.data.success) {
        setAssignment(res.data.assignment);
        setEditMode(false);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to update assignment.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this assignment?")) return;

    try {
      const res = await axios.delete(
        `${hostURL}/teacher/assignment/${assignmentId}`,
        { headers: { authToken: token } }
      );

      if (res.data.success) {
        alert("Assignment deleted successfully!");
        window.location.href = `/teacher/courses/${assignment.courseId}`;
      }
    } catch (err) {
      console.error(err);
      setError("Failed to delete assignment.");
    }
  };

  const handleGrade = async (studentId) => {
    try {
      const res = await axios.post(
        `${hostURL}/teacher/assignment/${assignmentId}/grade`,
        {
          studentId,
          grade: gradeData.grade,
          feedback: gradeData.feedback,
        },
        { headers: { authToken: token } }
      );

      if (res.data.success) {
        alert("Grade submitted!");
      }
    } catch (err) {
      console.error(err);
      setError("Failed to submit grade.");
    }
  };

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading assignment...</p>
      </div>
    );

  if (error) return <p className="text-danger text-center">{error}</p>;
  if (!assignment) return null;

  return (
    <div className="p-4">
      {/* Header */}
      <div className="mb-4 p-4 shadow-sm rounded-3 bg-light">
        <h2 className="fw-bold display-6">
          Manage Assignment: {assignment.title}
        </h2>
        <Link
          to={`/teacher/courses/${assignment.courseId}`}
          className="btn btn-outline-secondary mt-3"
        >
          ← Back to Course
        </Link>
      </div>

      {/* Edit Assignment */}
      <div className="card p-4 shadow-sm mb-5">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h4 className="fw-semibold">Assignment Details</h4>

          <div className="d-flex gap-2">
            <button
              className="btn btn-danger d-flex align-items-center"
              onClick={handleDelete}
            >
              <FontAwesomeIcon icon={faTrash} className="me-2" />
              Delete
            </button>

            <button
              className="btn btn-sm btn-primary"
              onClick={() => setEditMode(!editMode)}
            >
              {editMode ? "Cancel" : "Edit"}
            </button>
          </div>
        </div>

        {editMode ? (
          <div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Title</label>
              <input
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Description</label>
              <textarea
                className="form-control"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              ></textarea>
            </div>

            <div className="mb-3">
              <label className="form-label fw-semibold">Due Date</label>
              <input
                type="date"
                className="form-control"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <button className="btn btn-success w-100" onClick={handleUpdate}>
              Save Changes
            </button>
          </div>
        ) : (
          <div className="mt-3">
            <p>
              <strong>Title:</strong> {assignment.title}
            </p>
            <p>
              <strong>Description:</strong>{" "}
              {assignment.description || "None"}
            </p>
            <p>
              <strong>Due Date:</strong>{" "}
              {new Date(assignment.dueDate).toLocaleDateString()}
            </p>
          </div>
        )}
      </div>

      {/* Submissions */}
      <div className="card p-4 shadow-sm">
        <h4 className="fw-semibold mb-3">Student Submissions</h4>

        {assignment.submissions?.length === 0 ? (
          <p className="text-muted">No submissions yet.</p>
        ) : (
          assignment.submissions.map((sub) => (
            <div
              className="border rounded p-3 mb-3 shadow-sm"
              key={sub.studentId}
            >
              <p>
                <strong>Student:</strong> {sub.studentName}
              </p>

              <p>
                <strong>Submitted File:</strong>{" "}
                {sub.fileUrl ? (
                  <a href={sub.fileUrl} target="_blank" rel="noreferrer">
                    View File
                  </a>
                ) : (
                  "No file"
                )}
              </p>

              <div className="mb-2">
                <label className="fw-semibold">Grade</label>
                <input
                  className="form-control"
                  value={gradeData.grade}
                  onChange={(e) =>
                    setGradeData({ ...gradeData, grade: e.target.value })
                  }
                />
              </div>

              <div className="mb-2">
                <label className="fw-semibold">Feedback</label>
                <textarea
                  className="form-control"
                  rows={2}
                  value={gradeData.feedback}
                  onChange={(e) =>
                    setGradeData({ ...gradeData, feedback: e.target.value })
                  }
                ></textarea>
              </div>

              <button
                className="btn btn-primary"
                onClick={() => handleGrade(sub.studentId)}
              >
                Submit Grade
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageAssignment;
