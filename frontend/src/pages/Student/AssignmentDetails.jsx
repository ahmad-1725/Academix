import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AssignmentDetails = () => {
  const { assignmentId } = useParams();
  const { token } = useAuth();

  const hostURL =
    "http://localhost:5000";

  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token || !assignmentId) return;

    const fetchAssignment = async () => {
      try {
        setLoading(true);

        const response = await axios.get(
          `${hostURL}/student/assignment/${assignmentId}`,
          {
            headers: {
              authToken: token,
            },
          }
        );

        setAssignment(response.data.assignment);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.error ||
            "Failed to load assignment"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignment();
  }, [token, assignmentId, hostURL]);

  const handleSubmitAssignment = async () => {
    if (!file) {
      alert("Please select a file");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("file", file);

      await axios.post(
        `${hostURL}/student/assignment/${assignmentId}/submit`,
        formData,
        {
          headers: {
            authToken: token,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      const updated = await axios.get(
        `${hostURL}/student/assignment/${assignmentId}`,
        {
          headers: {
            authToken: token,
          },
        }
      );

      setAssignment(updated.data.assignment);

      alert("Assignment submitted successfully");
    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.error ||
          "Failed to submit assignment"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center p-5">
        <div
          className="spinner-border text-primary"
          role="status"
        />
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger m-4">
        {error}
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="alert alert-warning m-4">
        Assignment not found
      </div>
    );
  }

  const mySubmission = assignment.mySubmission;

  return (
    <div className="p-4">
      {/* Header */}
      <div className="mb-4 p-4 shadow-sm rounded-3 bg-light">
        <h2 className="fw-bold display-6">
          {assignment.title}
        </h2>

        <Link
          to="/student/assignments"
          className="btn btn-outline-secondary mt-3"
        >
          ← Back to Assignments
        </Link>
      </div>

      {/* Assignment Details */}
      <div className="card p-4 shadow-sm mb-4">
        <h4 className="fw-semibold mb-3">
          Assignment Details
        </h4>

        <p>
          <strong>Title:</strong> {assignment.title}
        </p>

        <p>
          <strong>Description:</strong>{" "}
          {assignment.description || "No description"}
        </p>

        <p>
          <strong>Due Date:</strong>{" "}
          {new Date(
            assignment.dueDate
          ).toLocaleString()}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          {mySubmission ? (
            <span className="badge bg-success">
              Submitted
            </span>
          ) : (
            <span className="badge bg-danger">
              Not Submitted
            </span>
          )}
        </p>
      </div>

      {/* Submission Section */}
      <div className="card p-4 shadow-sm">
        <h4 className="fw-semibold mb-3">
          My Submission
        </h4>

        {mySubmission ? (
          <>
            <div className="alert alert-success">
              Assignment submitted successfully.
            </div>

            {mySubmission.fileUrl && (
              <div className="mb-3">
                <strong>Submitted File:</strong>
                <br />
                <a
                  href={mySubmission.fileUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  View Submitted File
                </a>
              </div>
            )}

            {mySubmission.grade && (
              <div className="mb-3">
                <strong>Grade:</strong>{" "}
                <span className="badge bg-primary">
                  {mySubmission.grade}
                </span>
              </div>
            )}

            {mySubmission.feedback && (
              <div className="mb-3">
                <strong>Feedback:</strong>
                <div className="border rounded p-3 mt-2 bg-light">
                  {mySubmission.feedback}
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="mb-3">
              <label className="form-label fw-semibold">
                Upload Assignment File
              </label>

              <input
                type="file"
                className="form-control"
                onChange={(e) =>
                  setFile(e.target.files[0])
                }
              />
            </div>

            <button
              className="btn btn-primary"
              disabled={submitting}
              onClick={handleSubmitAssignment}
            >
              {submitting
                ? "Submitting..."
                : "Submit Assignment"}
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default AssignmentDetails;