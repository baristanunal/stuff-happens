import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // The component now handles navigation after the logout action is complete.
  const onLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1
          onClick={() => navigate(user ? "/actions" : "/")}
          style={{ cursor: "pointer" }}
        >
          Stuff Happens
        </h1>
        {user && (
          <div className="header-user-info">
            <span>Welcome, {user.username}</span>
            <button onClick={onLogout} className="button-sm">
              Logout
            </button>
          </div>
        )}
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
