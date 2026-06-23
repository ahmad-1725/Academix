import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

const TeacherViewClass = () => {
  const { token } = useAuth();
  const { classId } = useParams();

  const [classData, setClassData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token || !classId) return;

    const fetchClassAndCourses = async () => {
      try {
        setLoading(true);

        // Fetch all classes and find this one
        const classRes = await axios.get(`${hostURL}/teacher/classes`, {
          headers: { authToken: token },
        });

        if (!classRes.data.success) {
          setError("Failed to load classes");
          return;
        }

        const cls = classRes.data.classes.find((c) => c._id === classId);
        if (!cls) {
          setError("Class not found.");
          return;
        }
        setClassData(cls);

        // Fetch courses for this class using the new backend route
        console.log(classId)
        const coursesRes = await axios.get(
          `${hostURL}/teacher/classes/${classId}/courses`,
          { headers: { authToken: token } }
        );
        console.log(coursesRes.data)
        if (!coursesRes.data.success) {
          setError("Failed to load courses");
          return;
        }

        setCourses(coursesRes.data.courses);
      } catch (err) {
        console.error(err);
        setError("Failed to load class details or courses.");
      } finally {
        setLoading(false);
      }
    };

    fetchClassAndCourses();
  }, [token, classId]);

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading class details...</p>
      </div>
    );

  if (error) return <p className="text-danger text-center mt-3">{error}</p>;

  if (!classData) return null;

  return (
    <div className="p-4">
      <h2 className="fw-bold mb-4">{classData.className}</h2>

      {/* Courses */}
      <div className="mb-5">
        <h4 className="fw-semibold mb-3">Courses</h4>
        {courses.length === 0 ? (
          <p className="text-muted">No courses in this class.</p>
        ) : (
          <div className="row g-3">
            {courses.map((course) => (
              <div className="col-md-6 col-lg-4" key={course._id}>
                <div className="card shadow-sm hover-card h-100">
                  <div className="card-body d-flex flex-column">
                    <h5 className="fw-bold">{course.title}</h5>
                    <p className="text-muted mb-1">Code: {course.courseCode}</p>
                    <p className="mt-auto">
                      <Link
                        to={`/teacher/courses/${course._id}`}
                        className="btn btn-primary w-100"
                      >
                        View Course
                      </Link>
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Students */}
      <div>
        <h4 className="fw-semibold mb-3">Students</h4>
        {classData.students.length === 0 ? (
          <p className="text-muted">No students enrolled.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover">
              <thead className="table-light">
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {classData.students.map((s) => (
                  <tr key={s._id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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

export default TeacherViewClass;
