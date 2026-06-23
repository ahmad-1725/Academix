import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { FaBook, FaChalkboardTeacher, FaClipboardList, FaBullhorn } from "react-icons/fa";

const StudentDashboard = () => {
  const { user, token } = useAuth();
  const [student, setStudent] = useState(null);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        setLoading(true);

        // Parallel fetching of profile, classes, courses, announcements
        const [profileRes, classesRes, coursesRes, annRes] = await Promise.all([
          axios.post(`${hostURL}/auth/profile`, {}, { headers: { authToken: token } }),
          axios.get(`${hostURL}/student/classes`, { headers: { authToken: token } }),
          axios.get(`${hostURL}/student/courses`, { headers: { authToken: token } }),
          axios.get(`${hostURL}/announcements`, { headers: { authToken: token } })
        ]);

        setStudent(profileRes.data.user || {});
        setClasses(classesRes.data.classes || []);
        setCourses(coursesRes.data.courses || []);
        setAnnouncements((annRes.data.announcements || []).slice(0, 3));

        // Fetch assignments for each course
        let allAssignments = [];
        for (let course of coursesRes.data.courses || []) {
          const res = await axios.get(`${hostURL}/student/assignments/${course._id}`, {
            headers: { authToken: token }
          });
          const courseAssignments = res.data.assignments || [];
          courseAssignments.forEach(a => a.course = course);
          allAssignments = [...allAssignments, ...courseAssignments];
        }
        setAssignments(allAssignments.slice(-5));

      } catch (err) {
        console.error(err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (loading) return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary"></div>
      <p className="mt-3">Loading dashboard...</p>
    </div>
  );

  if (error) return <p className="text-danger text-center mt-3">{error}</p>;

  return (
    <div className="p-4">
      {/* Header */}
      <div className="mb-5 text-center">
        <h1 className="fw-bold display-6">Welcome back{student ? `, ${student.name}` : ""}!</h1>
        <p className="text-muted">Here's a snapshot of your courses, classes, assignments, and announcements.</p>
      </div>

      {/* Stats Cards */}
      <div className="row g-4 mb-5">
        <DashboardCard icon={<FaBook size={28} />} title="Courses" value={courses.length} color="#4f46e5" />
        <DashboardCard icon={<FaChalkboardTeacher size={28} />} title="Classes" value={classes.length} color="#059669" />
        <DashboardCard icon={<FaClipboardList size={28} />} title="Assignments" value={assignments.length} color="#f59e0b" />
        <DashboardCard icon={<FaBullhorn size={28} />} title="Announcements" value={announcements.length} color="#ef4444" />
      </div>

      {/* Recent Assignments */}
      <ListSection title="Recent Assignments" items={assignments} renderItem={(a) => (
        <li key={a._id} className="list-group-item">
          📌 <strong>{a.title}</strong> ({a.course?.title || "N/A"}) - Due: {new Date(a.dueDate).toLocaleDateString()}
        </li>
      )} />

      {/* Recent Announcements */}
      <ListSection title="Recent Announcements" items={announcements} renderItem={(a) => (
        <li key={a._id} className="list-group-item">
          📢 <strong>{a.title}</strong> - {a.description}
        </li>
      )} />

      {/* Custom Styles */}
      <style>{`
        .card-dashboard {
          border-radius: 12px;
          padding: 20px;
          color: white;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          transition: transform 0.3s, box-shadow 0.3s;
        }
        .card-dashboard:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.15);
        }
        .list-group-item {
          border: none;
          border-radius: 8px;
          margin-bottom: 8px;
          background-color: #f9f9f9;
        }
      `}</style>
    </div>
  );
};

// Dashboard Stats Card Component
const DashboardCard = ({ icon, title, value, color }) => (
  <div className="col-md-3">
    <div className="card-dashboard" style={{ backgroundColor: color }}>
      <div className="mb-3">{icon}</div>
      <h5 className="fw-bold">{title}</h5>
      <p className="display-6 fw-bold mb-0">{value}</p>
    </div>
  </div>
);

// Generic List Section Component
const ListSection = ({ title, items, renderItem }) => (
  <div className="card shadow-sm border-0 p-3 mb-3">
    <h5 className="fw-bold mb-3">{title}</h5>
    <ul className="list-group list-group-flush">
      {items.length > 0 ? items.map(renderItem) : <li className="list-group-item text-muted">No items yet.</li>}
    </ul>
  </div>
);

export default StudentDashboard;
