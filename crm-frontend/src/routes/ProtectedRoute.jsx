import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute({ children, role }) {
  const { user } = useAuth();

  // If user not logged in → send to login
  if (!user) {
    return <Navigate to="/login" />;
  }

  // If role requirement exists and user role doesn't match
  if (role && user.role !== role) {
    return <Navigate to="/forbidden" />;
  }

  // Otherwise allow
  return children;
}
