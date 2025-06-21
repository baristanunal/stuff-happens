// client/src/pages/GamePage.jsx

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import * as api from "../api";
import Card from "../components/Card";
import Timer from "../components/Timer";
import Lives from "../components/Lives";
import ResultModal from "../components/ResultModal";
import "../App.css";

// --- Draggable Wrapper ---
const Draggable = ({ id, children, isLocked, isDragging }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
    disabled: isLocked,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    opacity: isDragging ? 0 : 1,
    cursor: isLocked ? "default" : "grab",
  };
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {children}
    </div>
  );
};

// --- Drop Zone ---
const DropZone = ({ id }) => {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`drop-zone ${isOver ? "drop-zone-over" : ""}`}
    />
  );
};

// --- Main Game Page Component ---
const GamePage = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const initStarted = useRef(false);

  // State Management
  const [gameStatus, setGameStatus] = useState("loading");
  const [laneCards, setLaneCards] = useState([]);
  const [displayLane, setDisplayLane] = useState([]);
  const [drawnCard, setDrawnCard] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [guessedPosition, setGuessedPosition] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [isCardPlaced, setIsCardPlaced] = useState(false);
  const [lives, setLives] = useState(3);
  const [roundsWon, setRoundsWon] = useState(0);
  const [nextRoundNumber, setNextRoundNumber] = useState(1);
  const [modalInfo, setModalInfo] = useState({
    title: "",
    message: "",
    buttons: [],
  });
  const [roundOutcome, setRoundOutcome] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor));

  // --- MODIFICATION START: Abort game on component unmount ---
  useEffect(() => {
    // This function will be called when the component is unmounted
    return () => {
      // We only want to abort if the game is currently 'playing' or 'loading-next'
      // We use a ref to get the most current gameStatus, as the cleanup function
      // captures the state from the initial render.
      if (
        gameStatusRef.current === "playing" ||
        gameStatusRef.current === "loading-next"
      ) {
        const url = `http://localhost:3001/api/games/${gameId}/abort`;
        // Use navigator.sendBeacon for reliable "fire and forget" requests on page unload.
        navigator.sendBeacon(url);
      }
    };
  }, [gameId]); // Dependency array ensures cleanup runs for the correct gameId

  // Create a ref to hold the current gameStatus
  const gameStatusRef = useRef(gameStatus);
  useEffect(() => {
    gameStatusRef.current = gameStatus;
  }, [gameStatus]);
  // --- MODIFICATION END ---

  // --- Initial Game Setup ---
  useEffect(() => {
    if (initStarted.current) return;
    initStarted.current = true;

    const setupGame = async () => {
      try {
        const initialCards = [];
        const drawnIds = new Set();
        while (initialCards.length < 3) {
          const newCard = await api.drawNewCardForGame(gameId);
          if (!drawnIds.has(newCard.id)) {
            initialCards.push(newCard);
            drawnIds.add(newCard.id);
          }
        }
        await api.createInitialRounds(
          gameId,
          initialCards.map((c) => c.id)
        );
        const detailedInitialCards = await Promise.all(
          initialCards.map((c) => api.getCardById(c.id))
        );
        const sortedInitial = [...detailedInitialCards].sort(
          (a, b) => a.index - b.index
        );
        setLaneCards(sortedInitial);
        setDisplayLane(sortedInitial);
        const firstCardToPlay = await api.drawNewCardForGame(gameId);
        setDrawnCard(firstCardToPlay);
        setGameStatus("playing");
      } catch (err) {
        console.error(err);
        setModalInfo({
          title: "Error",
          message: "Failed to load the game. Please try again.",
          buttons: [
            { label: "Go to Actions", onClick: () => navigate("/actions") },
          ],
        });
        setGameStatus("error");
      }
    };
    setupGame();
  }, [gameId, navigate]);

  // --- Game Logic ---
  const processRoundResult = async (wasCorrect, revealedCard, isTimeout) => {
    const currentLives = wasCorrect ? lives : lives - 1;
    const currentRoundsWon = wasCorrect ? roundsWon + 1 : roundsWon;
    let title = wasCorrect ? "Round Won!" : "Wrong Prediction!";
    if (isTimeout) title = "Time's Up!";

    setLives(currentLives);
    setRoundsWon(currentRoundsWon);

    const finalLaneWithNewCard = [...laneCards, revealedCard].sort(
      (a, b) => (a.index ?? a.cardIndex) - (b.index ?? b.cardIndex)
    );

    if (wasCorrect) {
      setLaneCards(finalLaneWithNewCard);
    }

    if (currentLives === 0) {
      setDisplayLane(laneCards);
    } else {
      setDisplayLane(finalLaneWithNewCard);
    }

    if (currentLives === 0) {
      setGameStatus("game-lost");
      await api.endGame(gameId, "lost", laneCards.length);
      setModalInfo({
        title: "Game Over",
        message: "You've run out of lives!",
        buttons: [
          {
            label: "Play Again",
            onClick: () => navigate("/actions"),
            className: "btn-primary",
          },
          { label: "View History", onClick: () => navigate("/history") },
        ],
      });
    } else if (currentRoundsWon === 3) {
      setGameStatus("game-won");
      await api.endGame(gameId, "won", finalLaneWithNewCard.length);
      setModalInfo({
        title: "You Win!",
        message: "You successfully collected all the cards!",
        buttons: [
          {
            label: "Play Again",
            onClick: () => navigate("/actions"),
            className: "btn-primary",
          },
          { label: "View History", onClick: () => navigate("/history") },
        ],
      });
    } else {
      setGameStatus("round-over");
      const message = wasCorrect
        ? `The card's index was <strong>${
            revealedCard.index ?? revealedCard.cardIndex
          }</strong>.`
        : "Better luck next time!";
      setModalInfo({
        title,
        message,
        buttons: [
          {
            label: "Next Round",
            onClick: handleNextRound,
            className: "btn-primary",
          },
        ],
      });
    }
  };

  const handleTimeUp = () => {
    if (isLocked) return;
    setRoundOutcome({ wasCorrect: false });
    handleLockAnswer(true);
  };

  const handleLockAnswer = async (isTimeout = false) => {
    if (guessedPosition === null && !isTimeout) return;
    setIsLocked(true);

    try {
      const revealedCard = await api.getCardById(drawnCard.id);
      const correctLane = [...laneCards, revealedCard].sort(
        (a, b) => (a.index ?? a.cardIndex) - (b.index ?? b.cardIndex)
      );
      const correctPosition = correctLane.findIndex(
        (c) => c.id === revealedCard.id
      );
      const wasCorrect = !isTimeout && guessedPosition === correctPosition;

      setRoundOutcome({ wasCorrect });

      const { roundId } = await api.createRound(
        gameId,
        drawnCard.id,
        nextRoundNumber
      );
      await api.updateRound(roundId, wasCorrect, guessedPosition);

      processRoundResult(wasCorrect, revealedCard, isTimeout);
    } catch (err) {
      console.error(err);
      setModalInfo({
        title: "Error",
        message: "Could not verify your answer.",
        buttons: [
          { label: "Go to Actions", onClick: () => navigate("/actions") },
        ],
      });
    }
  };

  const handleNextRound = async () => {
    setGameStatus("loading-next");
    setModalInfo({ title: "" });
    try {
      const newLaneFromApi = await api.getLaneCards(gameId);
      const sortedLane = newLaneFromApi.sort(
        (a, b) => (a.index ?? a.cardIndex) - (b.index ?? b.cardIndex)
      );
      setLaneCards(sortedLane);
      setDisplayLane(sortedLane);

      const newDrawnCard = await api.drawNewCardForGame(gameId);
      const { nextRoundNumber: newRoundNum } = await api.getNextRoundNumber(
        gameId
      );
      setDrawnCard(newDrawnCard);
      setNextRoundNumber(newRoundNum);

      setIsCardPlaced(false);
      setGuessedPosition(null);
      setIsLocked(false);
      setRoundOutcome(null);
      setGameStatus("playing");
    } catch (err) {
      console.error(err);
      setModalInfo({
        title: "Error",
        message: "Failed to load the next round.",
        buttons: [
          { label: "Go to Actions", onClick: () => navigate("/actions") },
        ],
      });
    }
  };

  // --- Drag and Drop Handlers ---
  const handleDragStart = (event) => {
    if (event.active.id !== drawnCard?.id) return;
    setActiveCard(drawnCard);
    setDisplayLane(laneCards);
  };

  const handleDragOver = (event) => {
    const { over } = event;
    const position = over ? parseInt(String(over.id).split("-")[1]) : null;
    setGuessedPosition(position);
  };

  const handleDragEnd = (event) => {
    setActiveCard(null);
    if (
      event.active.id === drawnCard?.id &&
      event.over &&
      guessedPosition !== null
    ) {
      const newDisplayLane = [...laneCards];
      newDisplayLane.splice(guessedPosition, 0, drawnCard);
      setDisplayLane(newDisplayLane);
      setIsCardPlaced(true);
    } else {
      setDisplayLane(laneCards);
      setIsCardPlaced(false);
      setGuessedPosition(null);
    }
  };

  // --- Render Logic ---
  if (gameStatus === "loading") {
    return <div className="loading-container">Loading Game...</div>;
  }

  const isGameOver = gameStatus === "game-won" || gameStatus === "game-lost";
  const showTimer = gameStatus === "playing" && !isLocked;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="game-page">
        <div className="game-header">
          <h1 className="game-title">Game On!</h1>
          <p className="game-instructions">
            Drag the new card into its correct position in the lane.
          </p>
          <div className="game-status-bar">
            <div className="game-status-item">
              <span>Lives: </span>
              <Lives count={lives} total={3} />
            </div>
            <div className="status-separator"></div>
            <div className="game-status-item">
              <span>Time Left: </span>
              {showTimer && (
                <Timer
                  duration={30}
                  onTimeUp={handleTimeUp}
                  isPaused={isLocked}
                />
              )}
            </div>
          </div>
        </div>

        <div className="game-board-container">
          <div className="game-lane">
            {!isLocked && <DropZone id="drop-0" />}
            {displayLane.map((card, index) => (
              <React.Fragment key={card.id}>
                {card.id === drawnCard?.id ? (
                  <Draggable
                    id={card.id}
                    isLocked={isLocked}
                    isDragging={!!activeCard}
                  >
                    <Card
                      card={card}
                      isIndexVisible={isLocked && roundOutcome?.wasCorrect}
                    />
                  </Draggable>
                ) : (
                  <Card card={card} isIndexVisible={true} />
                )}
                {!isLocked && <DropZone id={`drop-${index + 1}`} />}
              </React.Fragment>
            ))}
          </div>

          {drawnCard && !isCardPlaced && !isLocked && (
            <div className="drawn-card-area">
              <Draggable
                id={drawnCard.id}
                isLocked={isLocked}
                isDragging={!!activeCard}
              >
                <Card card={drawnCard} isIndexVisible={false} />
              </Draggable>
            </div>
          )}
        </div>

        {/* Game Over Modal with Summary */}
        {isGameOver && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2
                className={
                  gameStatus === "game-won" ? "text-success" : "text-danger"
                }
              >
                {modalInfo.title}
              </h2>
              <p>{modalInfo.message}</p>

              <div className="game-summary">
                <h4>Final Card Order:</h4>
                <div className="summary-lane">
                  {displayLane.map((card) => (
                    <Card key={card.id} card={card} isIndexVisible={true} />
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                {modalInfo.buttons?.map((button, index) => (
                  <button
                    key={index}
                    onClick={button.onClick}
                    className={`btn ${button.className || "btn-secondary"}`}
                  >
                    {button.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Round Over & Error Modals (No Summary) */}
        {(gameStatus === "round-over" || gameStatus === "error") && (
          <ResultModal
            title={modalInfo.title}
            message={modalInfo.message}
            buttons={modalInfo.buttons}
          />
        )}

        {!isLocked && (
          <div className="game-actions">
            <button
              onClick={() => handleLockAnswer(false)}
              disabled={!isCardPlaced}
              className="btn btn-lg btn-success"
            >
              Lock Answer
            </button>
          </div>
        )}
      </div>

      <DragOverlay>
        {activeCard ? <Card card={activeCard} isIndexVisible={false} /> : null}
      </DragOverlay>
    </DndContext>
  );
};

export default GamePage;
