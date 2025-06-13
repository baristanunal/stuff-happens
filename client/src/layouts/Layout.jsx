// client/src/layouts/Layout.jsx

import { Outlet, Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import logo from "../assets/stuff-happens-logo.png"; // Make sure this path is correct

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // This will be true for any page that is NOT the login page
  const showFloatingElements = location.pathname !== "/";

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
      {/* Conditionally render floating logo and user info */}
      {showFloatingElements && (
        <>
          <div className="page-logo-container">
            <Link to="/actions">
              <img src={logo} alt="Stuff Happens Logo" />
            </Link>
          </div>

          {user && (
            <div className="user-info-container">
              <span>Welcome, {user.username}!</span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </div>
          )}
        </>
      )}

      {/* The main content area where pages will be rendered */}
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
