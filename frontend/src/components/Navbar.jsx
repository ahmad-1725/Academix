import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { logOut, user, token } = useAuth();
  const navigate = useNavigate();

  const isLoggedIn = !!token;

  const handleLogOut = () => {
    logOut();
    navigate('/login');
  };

  // Determine home link based on role
  const homeLink = user?.role === 'admin' ? '/admin/dashboard' :
                   user?.role === 'teacher' ? '/teacher/dashboard' :
                   user?.role === 'student' ? '/student/dashboard' : '/login';

  return (
    <nav className="navbar navbar-expand-lg navbar-dark shadow-sm" style={{ background: 'linear-gradient(90deg, #4b6cb7, #182848)' }}>
      <div className="container">

        {/* Brand */}
        <Link className="navbar-brand fw-bold d-flex align-items-center" to={homeLink} style={{ letterSpacing: "1px" }}>
          Academix
        </Link>

        {/* Mobile Toggler */}
        <button className="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNavDropdown">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="navbarNavDropdown">
          <ul className="navbar-nav ms-auto align-items-lg-center">

            {/* Home */}
            <li className="nav-item mx-lg-2">
              <Link className="nav-link fw-semibold" to={homeLink}>Home</Link>
            </li>

            {/* Admin Links */}
            {user?.role === 'admin' && (
              <>
                <li className="nav-item mx-lg-2">
                  <Link className="nav-link fw-semibold" to="/admin/courses">Courses</Link>
                </li>
                <li className="nav-item mx-lg-2">
                  <Link className="nav-link fw-semibold" to="/admin/announcements">Announcements</Link>
                </li>
                {/* <li className="nav-item dropdown mx-lg-2">
                  <button className="btn nav-link dropdown-toggle fw-semibold text-white border-0 bg-transparent" data-bs-toggle="dropdown">
                    More
                  </button>
                  <ul className="dropdown-menu shadow border-0 rounded-3">
                    <li><Link className="dropdown-item py-2" to="/admin/users">Users</Link></li>
                    <li><Link className="dropdown-item py-2" to="/admin/classes">Classes</Link></li>
                    <li><Link className="dropdown-item py-2" to="/admin/settings">Settings</Link></li>
                  </ul>
                </li> */}
              </>
            )}

            {/* Teacher Links */}
            {user?.role === 'teacher' && (
              <>
                <li className="nav-item mx-lg-2">
                  <Link className="nav-link fw-semibold" to="/teacher/courses">My Courses</Link>
                </li>
                <li className="nav-item mx-lg-2">
                  <Link className="nav-link fw-semibold" to="/teacher/classes">My Classes</Link>
                </li>
              </>
            )}

            {/* Student Links */}
            {user?.role === 'student' && (
              <>
                <li className="nav-item mx-lg-2">
                  <Link className="nav-link fw-semibold" to="/student/courses">My Courses</Link>
                </li>
                <li className="nav-item mx-lg-2">
                  <Link className="nav-link fw-semibold" to="/student/classes">My Classes</Link>
                </li>
                <li className="nav-item mx-lg-2">
                  <Link className="nav-link fw-semibold" to="/student/announcements">Announcements</Link>
                </li>
              </>
            )}

            {/* Login / Logout
            <li className="ms-lg-3 mt-3 mt-lg-0">
              {isLoggedIn ? (
                <button onClick={handleLogOut} className="btn btn-light text-dark fw-semibold px-4 py-2 rounded-pill shadow-sm">
                  Logout
                </button>
              ) : (
                <Link to="/login" className="btn btn-light text-dark fw-semibold px-4 py-2 rounded-pill shadow-sm">
                  Login
                </Link>
              )}
            </li> */}

          </ul>
        </div>
      </div>

      <style>{`
        .nav-link { transition: 0.3s ease; }
        .nav-link:hover { color: #ffeb3b !important; transform: translateY(-1px); }
        .dropdown-item:hover { background-color: #4b6cb7 !important; color: white !important; }
      `}</style>
    </nav>
  );
};

export default Navbar;
