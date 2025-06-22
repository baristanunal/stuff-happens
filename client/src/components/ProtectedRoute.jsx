// client/src/components/ProtectedRoute.jsx

import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  if (!user) {
    // If loading is finished and there is still no user, then we redirect.
    return <Navigate to="/" replace />;
  }

  // If loading is finished and there is a user, render the child component.
  return children;
};

export default ProtectedRoute;
