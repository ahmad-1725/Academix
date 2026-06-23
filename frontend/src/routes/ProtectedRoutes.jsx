import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

//protects the routes from unauthorized access
const ProtectedRoute = ({ children, role }) => {
  const { user, token } = useAuth();

  console.log(user);
  // if user is not logged in
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  // if user's role isnt same as role required
  if (role && user.role !== role)
    return <Navigate to="/login" />

  return children;
};
export default ProtectedRoute;