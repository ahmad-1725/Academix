import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { Link } from "react-router-dom";

const TeacherClasses = () => {
  const { token } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchClasses = async () => {
      try {
        setLoading(true);
        const res = await axios.get(`${hostURL}/teacher/classes`, {
          headers: { authToken: token },
        });

        if (!res.data.success) {
          setError("Failed to load classes");
          return;
        }

        setClasses(res.data.classes || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load classes.");
      } finally {
        setLoading(false);
      }
    };

    fetchClasses();
  }, [token]);

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading classes...</p>
      </div>
    );

  if (error) return <p className="text-danger text-center mt-3">{error}</p>;

  if (classes.length === 0)
    return <p className="text-center text-muted mt-3">No classes assigned.</p>;

  return (
    <div className="p-4">
      <h2 className="fw-bold mb-4">My Classes</h2>
      <div className="row g-3">
        {classes.map((cls) => (
          <div className="col-md-6 col-lg-4" key={cls._id}>
            <div className="card shadow-sm h-100 hover-card">
              <div className="card-body d-flex flex-column">
                <h5 className="fw-bold">{cls.className}</h5>
                <p className="text-muted mb-1">Students: {cls.students.length}</p>
                <p className="text-muted mb-3">Courses: {cls.courses.length}</p>
                <Link
                  to={`/teacher/classes/${cls._id}`}
                  className="mt-auto btn btn-primary w-100"
                >
                  View Class
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .hover-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 0.7rem 1.5rem rgba(0,0,0,0.2);
          transition: all 0.3s ease;
        }
      `}</style>
    </div>
  );
};

export default TeacherClasses;
