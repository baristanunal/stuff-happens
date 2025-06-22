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
        // Use the centralized API function to check the session.
        const currentUser = await api.checkSession();
        setUser(currentUser);
      } catch (error) {
        // This will now only catch actual network errors or server issues.
        console.error("Failed to check session:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkUserSession();
  }, []);

  const handleLogin = async (credentials) => {
    try {
      const user = await api.login(credentials.username, credentials.password);
      setUser(user);
    } catch (error) {
      // Re-throw the error so the LoginPage component can catch it
      // and display a message to the user.
      throw error;
    }
  };

  const handleLogout = async () => {
    try {
      await api.logout();
      setUser(null);
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  };

  const value = { user, loading, login: handleLogin, logout: handleLogout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
