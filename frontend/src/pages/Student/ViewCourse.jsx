import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

const ViewCourse = () => {
  const { token } = useAuth();
  const { courseId } = useParams();

  const [course, setCourse] = useState();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchCourseData = async () => {
      try {
        setLoading(true);

        const courseRes = await axios.get(`${hostURL}/student/courses`, {
          headers: { authToken: token },
        });

        const currentCourse = courseRes.data.courses.find(c => c._id === courseId);
        setCourse(currentCourse);

        const assignmentRes = await axios.get(`${hostURL}/student/assignments/${courseId}`, {
          headers: { authToken: token },
        });
        setAssignments(assignmentRes.data.assignments || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load course data.");
      } finally {
        setLoading(false);
      }
    };

    fetchCourseData();
  }, [token, courseId]);

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-3">Loading course...</p>
      </div>
    );

  if (error) return <p className="text-danger text-center mt-3">{error}</p>;
  if (!course) return <p className="text-center mt-3">Course not found</p>;

  return (
    <div className="p-4">
      {/* Course Header */}
      <div className="mb-5 p-4 shadow-sm rounded-3 bg-light">
        <h1 className="fw-bold display-6 mb-2">{course.name}</h1>
        <p className="text-muted mb-2">
          <i className="bi bi-person-fill me-1"></i>
          Taught by: <span className="fw-semibold">{course.taughtBy?.name || "Unknown"}</span>
        </p>
        <p className="lead">{course.description || "No description available."}</p>
        <span className="badge bg-primary">{assignments.length} Assignment{assignments.length !== 1 && "s"}</span>
      </div>

      {/* Assignments Section */}
      <h4 className="mb-3">Assignments</h4>
      {assignments.length === 0 ? (
        <p className="text-center text-muted">No assignments available for this course.</p>
      ) : (
        <div className="row g-4">
          {assignments.map((assignment) => (
            <div className="col-12 col-md-6 col-lg-4" key={assignment._id}>
              <div className="card h-100 shadow-sm border-0 hover-shadow">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title fw-bold">{assignment.title}</h5>
                  <p className="text-muted mb-3">
                    <i className="bi bi-calendar3 me-1"></i>
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </p>
                  <Link
                    to={`/student/assignments/${assignment._id}`}
                    className="btn btn-primary mt-auto w-100"
                  >
                    View / Submit
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Custom CSS */}
      <style>{`
        .hover-shadow:hover {
          transform: translateY(-4px);
          box-shadow: 0 0.75rem 1.5rem rgba(0,0,0,0.15);
          transition: all 0.3s ease;
        }
        .card-body {
          display: flex;
          flex-direction: column;
        }
        .display-6 {
          font-size: 2.5rem;
        }
        .lead {
          font-size: 1.1rem;
        }
      `}</style>
    </div>
  );
};

export default ViewCourse;
