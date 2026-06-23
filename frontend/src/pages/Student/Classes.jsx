import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";

const StudentClasses = () => {
  const { token } = useAuth();

  const [myClass, setMyClass] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchClassData = async () => {
      try {
        setLoading(true);

        // Fetch student's class(es)
        const classRes = await axios.get(`${hostURL}/student/classes`, {
          headers: { authToken: token },
        });

        const classes = classRes.data.classes;

        if (!classes || classes.length === 0) {
          setError("You are not enrolled in any class.");
          setLoading(false);
          return;
        }

        const classObj = classes[0]; // since student has only 1 class
        setMyClass(classObj);

        // students are already populated in backend
        setStudents(classObj.students || []);

      } catch (err) {
        console.error(err);
        setError("Failed to load class data.");
      } finally {
        setLoading(false);
      }
    };

    fetchClassData();
  }, [token]);



  if (loading)
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary"></div>
        <p className="mt-3">Loading class details...</p>
      </div>
    );

  if (error) return <p className="text-danger text-center mt-3">{error}</p>;

  if (!myClass) return <p>No class assigned.</p>;


  return (
    <div className="p-3">
      {/* CLASS HEADER */}
      <h2 className="fw-bold mb-1">{myClass.className}</h2>
      <p className="text-muted">Your class details & enrolled students</p>

      {/* CLASS TEACHER */}
      {myClass.teacher && (
        <p className="fw-semibold">
          Class Teacher: <span className="text-primary">{myClass.teacher.name}</span>
        </p>
      )}

      {/* CLASS COURSES */}
      <div className="mt-4">
        <h4 className="fw-semibold mb-3">Class Courses</h4>

        {!myClass.courses || myClass.courses.length === 0 ? (
          <p className="text-muted">No courses assigned yet.</p>
        ) : (
          <div className="row g-3">
            {myClass.courses.map((course) => (
              <div className="col-md-6 col-lg-4" key={course._id}>
                <div className="card shadow-sm border-0 hover-shadow h-100">
                  <div className="card-body">
                    <h5 className="fw-bold">{course.title}</h5>
                    <p className="text-muted">
                      Code: {course.courseCode}
                    </p>
                    <p className="small">
                      {course.description || "No description available"}
                    </p>
                    <p className="mt-2 fw-semibold text-primary">
                      Teacher: {course.taughtBy?.name || "Unknown"}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* STUDENTS LIST */}
      <div className="mt-5">
        <h4 className="fw-semibold mb-3">Class Students</h4>

        {students.length === 0 ? (
          <p className="text-muted">No students enrolled.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-bordered table-hover">
              <thead className="table-light">
                <tr>
                  <th>Roll No</th>
                  <th>Name</th>
                </tr>
              </thead>

              <tbody>
                {students.map((s) => (
                  <tr key={s._id}>
                    <td>{s.rollNo ?? "N/A"}</td>
                    <td>{s.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style>{`
        .hover-shadow:hover {
          transform: translateY(-3px);
          box-shadow: 0 0.5rem 1rem rgba(0,0,0,0.15);
          transition: all 0.3s ease;
        }
      `}</style>
    </div>
  );
};

export default StudentClasses;
