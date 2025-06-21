// client/src/pages/HistoryPage.jsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // 1. Import useNavigate
import * as api from "../api";
import Card from "../components/Card";
import { format } from "date-fns";

const HistoryPage = () => {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate(); // 2. Get the navigate function

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const gamesData = await api.getGameHistory();
        gamesData.sort((a, b) => new Date(b.startTime) - new Date(a.startTime));
        setGames(gamesData);
      } catch (err) {
        setError("Failed to load game history. Please try again later.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  if (loading) {
    return <div className="loading-container">Loading Game History...</div>;
  }

  if (error) {
    return <div className="error-message">{error}</div>;
  }

  return (
    <div className="history-page-container">
      <h1 className="history-title">Game History</h1>
      {games.length === 0 ? (
        <p>No game history found. Go play a game!</p>
      ) : (
        <div className="history-list">
          {games.map((game) => (
            <div key={game.gameId} className="history-game-entry">
              <header className="history-game-header">
                <div className="header-info">
                  <h3>
                    Game Result:{" "}
                    <span className={`result-badge ${game.result}`}>
                      {game.result}
                    </span>
                  </h3>
                  <p>
                    Finished on:{" "}
                    {format(
                      new Date(game.startTime),
                      "MMMM d, yyyy 'at' h:mm a"
                    )}
                  </p>
                </div>
                {game.result !== "aborted" && (
                  <div className="header-total">
                    <span>Total Cards Collected</span>
                    <span className="total-cards-value">{game.totalCards}</span>
                  </div>
                )}
              </header>
              <div className="history-card-lane">
                {game.rounds.map(({ roundNumber, status, card }) => (
                  <div key={card.id} className="history-card-wrapper">
                    <div className="history-round-info">
                      {roundNumber === 0 ? (
                        <span className="round-status given">
                          Starting Hand
                        </span>
                      ) : (
                        <>
                          <span className="round-number">
                            Round {roundNumber}
                          </span>
                          <span
                            className={`round-status ${
                              status === "won" ? "won" : "lost"
                            }`}
                          >
                            {status}
                          </span>
                        </>
                      )}
                    </div>
                    <Card card={card} isIndexVisible={true} />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {/* 3. Add the Go Back button at the bottom */}
      <div className="page-bottom-actions">
        <button className="btn btn-primary" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    </div>
  );
};

export default HistoryPage;
