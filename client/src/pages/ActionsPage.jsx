// client/src/pages/ActionsPage.jsx

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import * as api from "../api"; // Assuming your api functions are in 'src/api/index.js'

function ActionsPage() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const handleNewGame = async () => {
    setIsLoading(true);
    setError("");
    try {
      // This function calls POST /api/games as per the guide
      const newGame = await api.createNewGame();

      // FIX: Check for 'newGame.gameId' instead of 'newGame.id'
      if (newGame && newGame.gameId) {
        // FIX: Navigate using 'newGame.gameId'
        navigate(`/play/${newGame.gameId}`);
      } else {
        // This error will now only be thrown if the API response is truly invalid
        throw new Error("Failed to create a new game session.");
      }
    } catch (err) {
      setError(err.message || "An error occurred. Please try again.");
      setIsLoading(false);
    }
  };

  const handleGoToHistory = () => {
    navigate("/history");
  };

  return (
    <div className="actions-page">
      <h1>What's Next?</h1>
      <p
        style={{
          color: "var(--text-secondary)",
          maxWidth: "400px",
          marginBottom: "2rem",
        }}
      >
        Challenge your luck by starting a new game, or review your past triumphs
        and tragedies in your game history.
      </p>
      <div className="actions-container">
        <button
          onClick={handleNewGame}
          className="btn btn-primary"
          disabled={isLoading}
          style={{ minWidth: "200px" }}
        >
          {isLoading ? "Starting..." : "Play New Game"}
        </button>
        <button
          onClick={handleGoToHistory}
          className="btn btn-secondary"
          style={{ minWidth: "200px" }}
        >
          History
        </button>
      </div>
      {error && <p className="error-message">{error}</p>}
    </div>
  );
}

export default ActionsPage;
