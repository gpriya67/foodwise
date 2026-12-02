import { Navigate } from "react-router-dom";

const StudentRoute = ({ children }) => {
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    user = null;
  }

  if (user?.role?.toLowerCase() === "admin") {
    return <Navigate to="/admin-dashboard" replace />;
  }

  return children;
};

export default StudentRoute;
