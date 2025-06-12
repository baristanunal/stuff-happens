import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
// The import paths have been updated to be more explicit, which can resolve issues in some build environments.
import { useAuth } from "../contexts/AuthContext.jsx";
import * as api from "../api";

const LoginPage = () => {
  // Hooks for navigation and authentication context
  const navigate = useNavigate();
  const { login } = useAuth();

  // State for form inputs and error messages
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  /**
   * Handles the form submission for logging in.
   * @param {React.FormEvent} e - The form event.
   */
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Clear previous errors

    try {
      // Call the login API endpoint
      const userData = await api.login(username, password);
      // Update the global auth state with the returned user
      login(userData);
      // Navigate to the main actions page on success
      navigate("/actions");
    } catch (err) {
      // If login fails, display an error message
      setError(
        err.message || "Failed to login. Please check your credentials."
      );
    }
  };

  return (
    <div className="login-page">
      {/* Left Column: Rules and Information */}
      <div className="rules-column">
        <h2>How To Play</h2>
        <p>
          Welcome to "Stuff Happens," the game where you prove how well you know
          just how bad things can get!
        </p>
        <ol>
          <li>
            <strong>The Setup:</strong> You start with three cards, sorted by
            their misfortune. This is your "lane of pain."
          </li>
          <li>
            <strong>The Challenge:</strong> A new card appears, but its badness
            level is hidden. You have 30 seconds to guess where it fits in your
            lane.
          </li>
          <li>
            <strong>The Verdict:</strong>
            <ul>
              <li>
                Guess right, and you keep the card. Collect 6 cards to win!
              </li>
              <li>
                Guess wrong, or run out of time, and you lose a life. Lose 3
                lives, and it's game over!
              </li>
            </ul>
          </li>
        </ol>
        <p>
          Log in to track your stats and game history, or play a quick demo
          round to see what it's all about.
        </p>
      </div>

      {/* Right Column: Login Form and Demo Button */}
      <div className="form-column">
        <h2>Login to Play</h2>
        <form onSubmit={handleLoginSubmit} className="login-form">
          <div className="form-group">
            <label htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {/* Display login error message if it exists */}
          {error && <p className="error-message">{error}</p>}
          <button type="submit" className="button-primary">
            Login
          </button>
        </form>
        <div className="divider">
          <span>OR</span>
        </div>
        <button onClick={() => navigate("/demo")} className="button-secondary">
          Play Demo Game
        </button>
      </div>
    </div>
  );
};

export default LoginPage;
