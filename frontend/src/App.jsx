import AuthProvider from "./context/AuthContext.jsx";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AlertProvider } from "./context/AlertContext.jsx";
import { Navigate } from "react-router-dom";

import AdminLayout from "./layout/AdminLayout.jsx";

import Login from "./pages/Login/login.jsx";
import Register from "./pages/Login/register";
//ADMIN 
import Dashboard from "./pages/Admin/Dashboard/Dashboard.jsx";
import Teachers from "./pages/Admin/Teachers/ViewTeachers.jsx";
import Students from './pages/Admin/Students/ViewStudents.jsx';
import Classes from './pages/Admin/Classes/ViewClasses.jsx';
import Courses from './pages/Admin/Courses/ViewCourses.jsx';
import Announcements from "./pages/Admin/Announcements/VIewAnnouncements.jsx";

//TEACHER
import TeacherLayout from "./layout/TeacherLayout.jsx";
import TeacherDashboard from "./pages/Teacher/TeacherDash.jsx";
import TeacherAnnouncements from "./pages/Teacher/Announcements.jsx";
import TeacherClasses from "./pages/Teacher/Classes.jsx";
import TeacherViewCourse from "./pages/Teacher/TeacherViewCourse.jsx";
import TeacherViewClass from "./pages/Teacher/ViewClass.jsx";

//STUDENT
import StudentLayout from "./layout/StudentLayout.jsx";
import StudentDashboard from "./pages/Student/Dashboard.jsx";
import StudentAssignments from "./pages/Student/Assignments.jsx";
import AssignmentDetails from "./pages/Student/AssignmentDetails.jsx";
import StudentAnnouncements from "./pages/Student/Announcements.jsx";
import StudentClasses from "./pages/Student/Classes.jsx";
import StudentCourses from "./pages/Student/Courses.jsx";
import ViewCourse from "./pages/Student/ViewCourse.jsx";
import StudentSettings from "./pages/Student/Settings.jsx";

import ProtectedRoute from './routes/ProtectedRoutes.jsx';
import CreateAssignment from "./pages/Teacher/CreateAssignment.jsx";
import ManageAssignment from "./pages/Teacher/ManageAssignment.jsx";

function App() {

  return (
    <>
      <AuthProvider>
        <AlertProvider>
          <Router>
            <Routes>
              <Route path="/" element={<Navigate to="/login" replace />} />

              {/* Login */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Admin Routes */}
              <Route path="/admin"
                element={<ProtectedRoute role="admin"> <AdminLayout /> </ProtectedRoute>}>

                <Route path="dashboard" element={<Dashboard />} />
                <Route path="teachers" element={<Teachers />} />
                <Route path="students" element={<Students />} />
                <Route path="classes" element={<Classes />} />
                <Route path="courses" element={<Courses />} />
                <Route path="announcements" element={<Announcements />} />
              </Route>

              {/* Student Routes */}
              <Route path="/student"
                element={<ProtectedRoute role="student"><StudentLayout /></ProtectedRoute>}>

                <Route path="dashboard" element={<StudentDashboard />} />
                <Route path="courses" element={<StudentCourses />} />
                <Route path="courses/:courseId" element={<ViewCourse />} />
                <Route path="classes" element={<StudentClasses />} />
                <Route path="announcements" element={<StudentAnnouncements />} />
                <Route path="assignments" element={<StudentAssignments />} />
                <Route path="assignment/:assignmentId" element={<AssignmentDetails />} />
                <Route path="settings" element={<StudentSettings />} />
                {/* <Route path="/assignments/:assignmentId" element={<AssignmentDetails/>} /> */}
              </Route>


              {/* Teacher Routes */}
              <Route path="/teacher"
                element={<ProtectedRoute role="teacher"><TeacherLayout /></ProtectedRoute>}>

                <Route path="dashboard" element={<TeacherDashboard />} />
                <Route path="announcements" element={<TeacherAnnouncements />} />
                <Route path="classes" element={<TeacherClasses />} />
                <Route path="classes/:classId" element={<TeacherViewClass />} />
                <Route path="courses/:courseId" element={<TeacherViewCourse />} />
                <Route path="assignments/create/:courseId" element={<CreateAssignment />} />
                <Route path="assignments/:assignmentId" element={<ManageAssignment />} />

              </Route>


            </Routes>
          </Router>
        </AlertProvider>
      </AuthProvider>
    </>
  )
}

export default App
