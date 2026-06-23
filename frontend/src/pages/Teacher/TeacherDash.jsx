import React, { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios";
import { FaChalkboard, FaBook, FaUsers } from "react-icons/fa";

const TeacherDashboard = () => {
  const { token } = useAuth();
  const [teacher, setTeacher] = useState(null);
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const hostURL = "http://localhost:5000" || process.env.REACT_APP_API_URL;

  useEffect(() => {
    if (!token) return;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);

        const profileRes = await axios.post(`${hostURL}/auth/profile`, {}, { headers: { authToken: token } });
        setTeacher(profileRes.data.user);

        const [classRes, courseRes] = await Promise.all([
          axios.get(`${hostURL}/teacher/classes`, { headers: { authToken: token } }),
          axios.get(`${hostURL}/teacher/courses`, { headers: { authToken: token } }),
        ]);

        setClasses(classRes.data.classes || []);
        setCourses(courseRes.data.courses || []);
      } catch (err) {
        console.error(err);
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [token]);

  if (loading) return (
    <div className="text-center py-5">
      <div className="spinner-border text-primary"></div>
      <p className="mt-3">Loading dashboard...</p>
    </div>
  );

  if (error) return <p className="text-danger text-center mt-3">{error}</p>;

  const totalStudents = classes.reduce((acc, cls) => acc + (cls.students?.length || 0), 0);

  return (
    <div className="p-4">
      {/* Greeting */}
      <div className="mb-5 text-center">
        <h1 className="fw-bold display-6">Welcome, {teacher?.name || "Teacher"}!</h1>
        <p className="text-muted">Here's an overview of your classes and courses.</p>
      </div>

      {/* Stats Cards */}
      <div className="row g-4 mb-5">
        <DashboardCard icon={<FaChalkboard size={28} />} title="Classes" value={classes.length} color="#059669" />
        <DashboardCard icon={<FaBook size={28} />} title="Courses" value={courses.length} color="#4f46e5" />
        <DashboardCard icon={<FaUsers size={28} />} title="Students" value={totalStudents} color="#f59e0b" />
      </div>

      {/* Classes Section */}
      <Section title="My Classes" items={classes} renderItem={(cls) => (
        <div key={cls._id} className="card shadow-sm p-3 hover-card">
          <h5 className="fw-bold">{cls.className}</h5>
          <p className="text-muted mb-1">Students: {cls.students.length}</p>
          <p className="text-muted small">Courses: {cls.courses.length}</p>
        </div>
      )} />

      {/* Courses Section */}
      <Section title="My Courses" items={courses} renderItem={(course) => (
        <div key={course._id} className="card shadow-sm p-3 hover-card">
          <h5 className="fw-bold">{course.title}</h5>
          <p className="text-muted mb-1">Code: {course.courseCode}</p>
          <p className="text-muted small">Class: {course.classId?.className || "Unknown"}</p>
        </div>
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
        .hover-card {
          border-radius: 12px;
          transition: transform 0.3s, box-shadow 0.3s;
        }
        .hover-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.15);
        }
      `}</style>
    </div>
  );
};

// Dashboard Stats Card Component
const DashboardCard = ({ icon, title, value, color }) => (
  <div className="col-md-4">
    <div className="card-dashboard text-white p-4 d-flex flex-column align-items-center justify-content-center" style={{ backgroundColor: color }}>
      <div className="mb-3">{icon}</div>
      <h5 className="fw-bold">{title}</h5>
      <p className="display-5 fw-bold mb-0">{value}</p>
    </div>
  </div>
);

// Generic Section Component
const Section = ({ title, items, renderItem }) => (
  <div className="mt-5">
    <h4 className="fw-semibold mb-3">{title}</h4>
    {items.length === 0 ? (
      <p className="text-muted">No {title.toLowerCase()} yet.</p>
    ) : (
      <div className="row g-3">
        {items.map((item) => (
          <div className="col-md-6 col-lg-4" key={item._id}>
            {renderItem(item)}
          </div>
        ))}
      </div>
    )}
  </div>
);

export default TeacherDashboard;
