import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import axios from "axios";

const StudentAssignments = () => {
  const { token, user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchAssignments = async () => {
      try {
        setLoading(true);

        // Step 1: Fetch all courses
        const courseRes = await axios.get(`${hostURL}/student/courses`, {
          headers: { authToken: token },
        });
        const studentCourses = courseRes.data.courses || [];
        setCourses(studentCourses);

        // Step 2: Fetch all assignments for each course
        let allAssignments = [];
        for (const course of studentCourses) {
          const assignmentRes = await axios.get(
            `${hostURL}/student/assignments/${course._id}`,
            { headers: { authToken: token } },
          );

          console.log(assignmentRes);
          const courseAssignments = assignmentRes.data.assignments || [];
          // Attach course info to assignment
          courseAssignments.forEach((a) => (a.course = course));
          allAssignments = [...allAssignments, ...courseAssignments];
        }

        setAssignments(allAssignments);
      } catch (err) {
        console.error(err);
        setError("Failed to load assignments.");
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, [token]);

  if (loading)
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status"></div>
        <p className="mt-3">Loading assignments...</p>
      </div>
    );

  if (error) return <p className="text-danger text-center mt-3">{error}</p>;

  if (assignments.length === 0)
    return <p className="text-center mt-3">No assignments available.</p>;

  return (
    <div className="p-4">
      <h2 className="mb-4">My Assignments</h2>
      <div className="row g-4">
        {assignments.map((assignment) => {
          const submission = assignment.submissions?.find(
            (s) => s.studentId.toString() === user.id,
          );

          return (
            <div className="col-12 col-md-6 col-lg-4" key={assignment._id}>
              <div className="card h-100 shadow-sm border-0 hover-shadow">
                <div className="card-body d-flex flex-column">
                  <h5 className="card-title fw-bold">{assignment.title}</h5>
                  <p className="text-muted mb-1">
                    Course: {assignment.course.title}
                  </p>
                  <p className="text-muted mb-2">
                    Due: {new Date(assignment.dueDate).toLocaleDateString()}
                  </p>
                  <p className="mb-2">
                    Status: {submission ? "Submitted" : "Not Submitted"}
                  </p>
                  <Link
                    to={`/student/assignment/${assignment._id}`}
                    className="btn btn-primary mt-auto w-100"
                  >
                    View / Submit
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>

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
      `}</style>
    </div>
  );
};

export default StudentAssignments;
