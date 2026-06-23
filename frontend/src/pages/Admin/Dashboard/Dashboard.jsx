import { useEffect, useState } from "react";
import { useAuth } from "../../../context/AuthContext";
import DashboardCard from "./DashboardCard";
import { useNavigate, Navigate } from "react-router-dom";
import axios from "axios";

const Dashboard = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const [adminRes, courseRes, classRes, teacherRes, studentRes] = await Promise.all([
          axios.post(`${hostURL}/auth/profile`, {}, { headers: { authToken: token } }),
          axios.get(`${hostURL}/admin/courses`, { headers: { authToken: token } }),
          axios.get(`${hostURL}/admin/classes`, { headers: { authToken: token } }),
          axios.get(`${hostURL}/admin/users`, { params: { role: "teacher" }, headers: { authToken: token } }),
          axios.get(`${hostURL}/admin/users`, { params: { role: "student" }, headers: { authToken: token } }),
        ]);

        setAdmin(adminRes.data.user || {});
        setCourses(courseRes.data.courses || []);
        setClasses(classRes.data.classes || []);
        setTeachers(teacherRes.data.users || []);
        setStudents(studentRes.data.users || []);
      } catch (error) {
        alert("Failed to load data. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  if (!user) return <Navigate to="/login" />;

  const handleAddTeacher = () => navigate('/admin/teachers');
  const handleAddStudent = () => navigate('/admin/students');
  const handleAddCourse = () => navigate('/admin/courses');
  const handleCreateAnnouncement = () => navigate('/admin/announcements');

  return (
    <div className="container py-3">
      {/* Header */}
      <div className="mb-5 text-center">
        <h2 className="fw-bold display-5">Admin Dashboard</h2>
        <p className="text-muted fs-5">
          Welcome back <strong> {admin?.name ? `, ${admin.name}` : ""}!</strong> Manage your system efficiently.
        </p>
      </div>

      {/* Dashboard Cards */}
      <div className="row g-4 mb-4">
        <DashboardCard icon="👨‍🏫" title="Teachers" value={teachers.length} color="#4b6cb7" />
        <DashboardCard icon="🎓" title="Students" value={students.length} color="#28a745" />
        <DashboardCard icon="📚" title="Courses" value={courses.length} color="#ff9800" />
        <DashboardCard icon="📅" title="Classes" value={classes.length} color="#d63384" />
      </div>

      {/* Quick Actions */}
      <div className="card shadow-sm border-0 p-4 mb-3">
        <h5 className="fw-bold mb-4 text-center">Quick Actions</h5>
        <div className="row g-3">
          <div className="col-md-3 col-6">
            <button className="btn btn-gradient-primary w-100 py-3" onClick={handleAddTeacher}>
              Add Teacher
            </button>
          </div>
          <div className="col-md-3 col-6">
            <button className="btn btn-gradient-success w-100 py-3" onClick={handleAddStudent}>
              Add Student
            </button>
          </div>
          <div className="col-md-3 col-6">
            <button className="btn btn-gradient-warning w-100 py-3" onClick={handleAddCourse}>
              Add Course
            </button>
          </div>
          <div className="col-md-3 col-6">
            <button className="btn btn-gradient-info w-100 py-3" onClick={handleCreateAnnouncement}>
              Create Announcement
            </button>
          </div>
        </div>
      </div>

      {loading && (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status"></div>
          <p className="mt-3">Loading dashboard data...</p>
        </div>
      )}

      {/* Styles */}
      <style>{`
        .btn-gradient-primary { background: linear-gradient(90deg, #4b6cb7, #182848); color: white; transition: 0.3s; border-radius: 12px; }
        .btn-gradient-primary:hover { opacity: 0.9; }

        .btn-gradient-success { background: linear-gradient(90deg, #28a745, #1e7e34); color: white; transition: 0.3s; border-radius: 12px; }
        .btn-gradient-success:hover { opacity: 0.9; }

        .btn-gradient-warning { background: linear-gradient(90deg, #ff9800, #e68900); color: white; transition: 0.3s; border-radius: 12px; }
        .btn-gradient-warning:hover { opacity: 0.9; }

        .btn-gradient-info { background: linear-gradient(90deg, #17a2b8, #0f6674); color: white; transition: 0.3s; border-radius: 12px; }
        .btn-gradient-info:hover { opacity: 0.9; }
      `}</style>
    </div>
  );
};

export default Dashboard;
