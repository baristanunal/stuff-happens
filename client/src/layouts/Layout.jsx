// client/src/layouts/Layout.jsx

import { Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import logo from "../assets/stuff-happens-logo.png"; // Make sure this path is correct

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/"); // Redirect to login page after logout
    } catch (error) {
      console.error("Failed to logout:", error);
      // Optionally handle logout error in the UI
    }
  };

  return (
    <div className="app-container">
      <header className="header">
        <div className="header-logo">
          <Link to={user ? "/actions" : "/"}>
            <img
              src={logo}
              alt="Stuff Happens Logo"
              style={{ height: "50px" }}
            />
          </Link>
        </div>
        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span>Welcome, {user.username}!</span>
            <button onClick={handleLogout} className="logout-btn">
              Logout
            </button>
          </div>
        )}
      </header>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
