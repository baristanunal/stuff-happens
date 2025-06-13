// client/src/pages/LoginPage.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import logo from "../assets/stuff-happens-logo.png";

function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();
    setError(""); // Clear previous errors
    if (!username || !password) {
      setError("Please enter both username and password.");
      return;
    }
    try {
      await login({ username, password });
      navigate("/actions");
    } catch (err) {
      setError(
        err.message || "Failed to login. Please check your credentials."
      );
    }
  };

  const handlePlayDemo = () => {
    navigate("/demo");
  };

  return (
    <div className="login-page">
      <div className="rules-column">
        <img
          src={logo}
          alt="Stuff Happens Logo"
          style={{ width: "250px", marginBottom: "2rem", alignSelf: "center" }}
        />
        <h2>How to Play</h2>
        <ul>
          <li>A starting lane of 3 sorted cards is dealt.</li>
          <li>A new card is drawn with its "bad luck" index hidden.</li>
          <li>
            You have <strong>30 seconds</strong> to place the new card in the
            correct spot.
          </li>
          <li>
            Guess correctly, and the card is added to your lane. Collect 6 to
            win!
          </li>
          <li>Guess wrong 3 times, and you lose!</li>
        </ul>
      </div>

      <div className="form-column">
        <div className="form-container">
          <h1>Welcome Back</h1>
          <form onSubmit={handleLogin} style={{ width: "100%" }}>
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Login
            </button>
          </form>

          {error && <p className="error-message">{error}</p>}

          <div className="or-divider">or</div>

          <button onClick={handlePlayDemo} className="btn btn-secondary">
            Play a Demo Round
          </button>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
