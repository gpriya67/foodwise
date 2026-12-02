import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const token = localStorage.getItem("token");

  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  if (!token) return <Navigate to="/login" replace />;

  if (adminOnly && user?.role?.toLowerCase() !== "admin") {
    return <Navigate to="/book" replace />;
  }

  return children;
};

export default ProtectedRoute;