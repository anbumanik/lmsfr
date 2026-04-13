import { Navigate } from "react-router-dom";

function PrivateRoute({ children, adminOnly = false, mentorOnly = false }) {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  if (!token) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && role !== "admin") {
    return <Navigate to="/" />;
  }

  if (mentorOnly && role !== "mentor" && role !== "admin") {
    return <Navigate to="/" />;
  }

  return children;
}

export default PrivateRoute;