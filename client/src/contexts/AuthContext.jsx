// client/src/contexts/AuthContext.jsx

import React, { useState, useEffect, createContext, useContext } from "react";
import * as api from "../api";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const currentUser = await api.checkSession();
        setUser(currentUser);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkUserSession();
  }, []);

  const handleLogin = (loggedInUser) => {
    setUser(loggedInUser);
  };

  // The logout handler is now only responsible for the API call and state update.
  // Navigation is handled by the component that calls this function.
  const handleLogout = async () => {
    try {
      await api.logout();
      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
      // Optionally re-throw or handle the error as needed
      throw error;
    }
  };

  const value = { user, loading, login: handleLogin, logout: handleLogout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
