import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import * as api from "../api";

/**
 * ActionsPage component serves as the main menu for a logged-in user,
 * allowing them to start a new game or view their game history.
 */
const ActionsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth(); // Get the current user from the AuthContext
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Handles the "Play New Game" button click.
   * It calls the API to create a new game and navigates to the game page on success.
   */
  const handleNewGame = async () => {
    setError("");
    setIsLoading(true);
    try {
      // The API call creates a new game record in the database.
      const newGame = await api.createNewGame();
      // On success, navigate to the dynamic route for the new game.
      navigate(`/play/${newGame.id}`);
    } catch (err) {
      setError("Failed to start a new game. Please try again later.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Handles the "View History" button click.
   * Navigates the user to the history page.
   */
  const handleViewHistory = () => {
    navigate("/history");
  };

  return (
    <div className="actions-page">
      <h2>Welcome, {user?.username || "Player"}!</h2>
      <p>Ready for another round of unfortunate events?</p>

      {/* Display an error message if the API call fails */}
      {error && <p className="error-message">{error}</p>}

      <div className="actions-buttons">
        <button
          onClick={handleNewGame}
          className="button-primary"
          disabled={isLoading}
        >
          {isLoading ? "Starting..." : "Play New Game"}
        </button>
        <button
          onClick={handleViewHistory}
          className="button-secondary"
          disabled={isLoading}
        >
          View History
        </button>
      </div>
    </div>
  );
};

export default ActionsPage;
