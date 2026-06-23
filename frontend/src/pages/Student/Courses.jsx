import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { Link } from "react-router-dom";

const StudentCourses = () => {
  const { token } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchCourses = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${hostURL}/student/courses`, {
          headers: { authToken: token },
        });
        setCourses(res.data.courses || []);
      } catch (err) {
        console.error("Failed to fetch courses:", err);
        setError("Failed to load courses");
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, [token]);

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-3">Loading courses...</p>
      </div>
    );
  if (error) return <p className="text-danger text-center mt-3">{error}</p>;

  return (
    <div className="p-3">
      <h2 className="mb-4">My Courses</h2>
      {courses.length === 0 ? (
        <p className="text-center">You are not enrolled in any courses yet.</p>
      ) : (
        <div className="row g-3">
          {courses.map((course) => (
            <div className="col-12 col-md-6 col-lg-4" key={course._id}>
              <div className="card h-100 shadow-sm border-0 hover-shadow">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title fw-bold">{course.name}</h5>
                  <p className="card-text text-muted mb-2">
                    Taught by: {course.taughtBy?.name || "Unknown"}
                  </p>
                  <p className="card-text mb-4">
                    {course.description || "No description available"}
                  </p>
                  <Link
                    to={`/student/courses/${course._id}`}
                    className="btn btn-primary mt-auto w-100"
                  >
                    View Course
                  </Link>

                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .hover-shadow:hover {
          transform: translateY(-3px);
          box-shadow: 0 0.5rem 1rem rgba(0,0,0,0.15);
          transition: all 0.3s ease;
        }
        .card-body {
          display: flex;
          flex-direction: column;
        }
      `}</style>
    </div>
  );
};

export default StudentCourses;
