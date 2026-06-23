import { useState } from "react";
import { useNavigate } from "react-router-dom";
import jwtDecode from "jwt-decode";
import axios from "axios";

const Register = () => {
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const [credentials, setCredentials] = useState({
    rollNo: "",
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const onChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    try {
      const response = await axios.post(
        "http://localhost:5000/auth/register",
        credentials
      );

      const { authToken } = response.data;

      if (!authToken) {
        setError("No token received from server");
        return;
      }

      const decoded = jwtDecode(authToken);
      const user = decoded.user;

      // redirect based on role
      switch (user.role) {
        case "admin":
          navigate("/admin/dashboard");
          break;
        case "student":
          navigate("/student/dashboard");
          break;
        case "teacher":
          navigate("/teacher/dashboard");
          break;
        default:
          navigate("/");
      }

    } catch (err) {
      console.error(err);

      if (err.response) {
        setError(err.response.data?.error || "Register failed");
      } else if (err.request) {
        setError("No response from server");
      } else {
        setError(err.message);
      }
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #667eea, #764ba2)",
      }}
    >
      <div
        className="card shadow-lg p-4"
        style={{
          width: "380px",
          borderRadius: "12px",
          backgroundColor: "rgba(255,255,255,0.95)",
        }}
      >
        <h3 className="text-center mb-4 fw-bold text-primary">Register</h3>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>

          {/* Name */}
          <input
            type="text"
            name="name"
            placeholder="Name"
            className="form-control mb-2"
            value={credentials.name}
            onChange={onChange}
            required
          />

          {/* Email */}
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="form-control mb-2"
            value={credentials.email}
            onChange={onChange}
            required
          />

          {/* Password */}
          <input
            type="password"
            name="password"
            placeholder="Password"
            className="form-control mb-2"
            value={credentials.password}
            onChange={onChange}
            required
          />

          {/* Role */}
          <select
            name="role"
            className="form-control mb-2"
            value={credentials.role}
            onChange={onChange}
          >
            <option value="student">Student</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>

          {/* Roll No (only needed for students but always safe to send) */}
          {credentials.role === "student" && (
            <input
              type="text"
              name="rollNo"
              placeholder="Roll No"
              className="form-control mb-2"
              value={credentials.rollNo}
              onChange={onChange}
              required
            />
          )}

          <button
            className="btn btn-primary w-100 mt-2"
            type="submit"
          >
            Register
          </button>
        </form>

        <p className="text-center mt-3 text-muted">
          Already have an account?{" "}
          <span
            className="text-primary"
            style={{ cursor: "pointer" }}
            onClick={() => navigate("/login")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};

export default Register;