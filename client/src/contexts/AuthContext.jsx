// client/src/contexts/AuthContext.jsx

import React, { useState, useEffect, createContext, useContext } from "react";
import * as api from "../api";

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeGameId, setActiveGameId] = useState(null);

  useEffect(() => {
    const checkUserSession = async () => {
      try {
        const response = await fetch("http://localhost:3001/api/users/me", {
          credentials: "include",
        });
        if (response.ok) {
          const currentUser = await response.json();
          setUser(currentUser);
        } else {
          setUser(null);
        }
      } catch (error) {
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
      throw error;
    }
  };

  const handleLogout = async () => {
    // If there is an active game, abort it first.
    if (activeGameId) {
      try {
        await api.abortGame(activeGameId);
      } catch (error) {
        // Log the error but proceed with logout regardless
        console.error(`Failed to abort game ${activeGameId}:`, error);
      }
    }

    // Then, proceed with the standard logout process.
    try {
      await api.logout();
      setUser(null);
      setActiveGameId(null); // Clear the active game on logout
    } catch (error) {
      console.error("Logout failed:", error);
      throw error;
    }
  };

  // Update the value passed to the provider
  const value = {
    user,
    loading,
    login: handleLogin,
    logout: handleLogout,
    setActiveGameId, // Expose the setter function
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
