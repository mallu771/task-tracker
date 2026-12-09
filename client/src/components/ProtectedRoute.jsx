import { Navigate, Outlet, useLocation } from "react-router-dom";
import { isLoggedIn, getUser } from "../lib/auth";

export default function ProtectedRoute({ adminOnly = false }) {
  const location = useLocation();

  if (!isLoggedIn()) return <Navigate to="/login" replace state={{ from: location }} />;
  if (adminOnly && !getUser()?.is_admin) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}