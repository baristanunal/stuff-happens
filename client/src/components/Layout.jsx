// client/src/layouts/Layout.jsx

import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import logo from "../assets/stuff-happens-logo.png"; // Make sure this path is correct

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Don't show the header on the login page
  const showHeader = location.pathname !== "/";

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/"); // Redirect to login page after logout
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  return (
    <div className="app-container">
      {showHeader && (
        <header className="header">
          <div className="header-logo">
            <Link to="/actions">
              {/* Increased logo size */}
              <img
                src={logo}
                alt="Stuff Happens Logo"
                style={{ height: "60px" }}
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
      )}
      <main
        className="main-content"
        style={!showHeader ? { padding: 0, height: "100vh" } : {}}
      >
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
