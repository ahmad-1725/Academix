import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import jwtDecode from "jwt-decode";
import axios from "axios";

const Login = () => {
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  const [error, setError] = useState(null);
  const { login } = useAuth();
  const navigate = useNavigate();

  const onChange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null); // reset previous errors

    try {
      const response = await axios.post("http://localhost:5000/auth/login", credentials);

      console.log("Login response:", response.data);

      const { authToken } = response.data;

      if (!authToken) {
        setError("No token received from server");
        return;
      }

      let decoded;
      try {
        decoded = jwtDecode(authToken);
      } catch (decodeError) {
        console.error("JWT decode failed:", decodeError);
        setError("Invalid token received");
        return;
      }

      const user = decoded.user;
      login(user, authToken);

      // Navigate based on role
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
      console.error("Login error:", err);

      // axios error handling
      if (err.response) {
        setError(err.response.data?.error || "Login failed");
      } else if (err.request) {
        setError("No response from server. Check backend.");
      } else {
        setError("Error: " + err.message);
      }
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center"
      style={{ minHeight: "100vh", background: "linear-gradient(135deg, #667eea, #764ba2)" }}
    >
      <div
        className="card shadow-lg p-4"
        style={{ width: "380px", borderRadius: "12px", backgroundColor: "rgba(255, 255, 255, 0.95)" }}
      >
        <h3 className="text-center mb-4 fw-bold text-primary">Login</h3>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label fw-semibold">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="form-control rounded-pill border-2"
              placeholder="Enter your email"
              value={credentials.email}
              onChange={onChange}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label fw-semibold">
              Password
            </label>
            <input
              type="password"
              id="password"
              name="password"
              className="form-control rounded-pill border-2"
              placeholder="Enter your password"
              value={credentials.password}
              onChange={onChange}
            />
          </div>

          <button
            className="btn btn-primary w-100 mt-3 rounded-pill shadow-sm"
            type="submit"
            style={{ background: "linear-gradient(135deg, #667eea, #764ba2)", border: "none" }}
          >
            Login
          </button>
        </form>

        <p className="text-center mt-3 text-muted" style={{ fontSize: "0.9rem" }}>
          Don't have an account? <span className="text-primary" onClick={()=>{navigate('/register')}}>Sign up</span>
        </p>
      </div>
    </div>
  );
};

export default Login;