// client/src/pages/DemoGamePage.jsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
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
import Card from "../components/Card.jsx";
import Timer from "../components/Timer.jsx";
import "../App.css";

// --- Reusable Draggable Component ---
const Draggable = ({ id, children, isLocked, isDragging }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
    disabled: isLocked,
  });
  const style = {
    opacity: isDragging ? 0 : 1,
    transform: CSS.Transform.toString(transform),
    cursor: isLocked ? "default" : "grab",
  };
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {children}
    </div>
  );
};

// --- Reusable DropZone Component ---
const DropZone = ({ id }) => {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`drop-zone ${isOver ? "drop-zone-over" : ""}`}
    />
  );
};

// --- Main Demo Game Page ---
const DemoGamePage = () => {
  const navigate = useNavigate();

  // State Management
  const [initialLane, setInitialLane] = useState([]);
  const [displayLane, setDisplayLane] = useState([]);
  const [drawnCard, setDrawnCard] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [guessedPosition, setGuessedPosition] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [roundResult, setRoundResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isCardPlaced, setIsCardPlaced] = useState(false);
  const [summaryLane, setSummaryLane] = useState([]);

  const sensors = useSensors(useSensor(PointerSensor));

  // --- Initial Game Setup ---
  useEffect(() => {
    const setupDemo = async () => {
      setIsLoading(true);
      setError("");
      try {
        const { demoCards } = await api.startDemo();
        const initialCardIds = demoCards.map((c) => c.id);
        const newCard = await api.drawDemoCard(initialCardIds);

        const sortedInitial = [...demoCards].sort((a, b) => a.index - b.index);
        setInitialLane(sortedInitial);
        setDisplayLane(sortedInitial);
        setDrawnCard(newCard);
      } catch (err) {
        setError("Failed to load the demo game. Please try again later.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    setupDemo();
  }, []);

  // --- Drag and Drop Handlers ---
  const handleDragStart = (event) => {
    if (event.active.id !== drawnCard?.id) return;
    setActiveCard(drawnCard);
    setDisplayLane(initialLane);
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
      const newDisplayLane = [...initialLane];
      newDisplayLane.splice(guessedPosition, 0, drawnCard);
      setDisplayLane(newDisplayLane);
      setIsCardPlaced(true);
    } else {
      setDisplayLane(initialLane);
      setIsCardPlaced(false);
      setGuessedPosition(null);
    }
  };

  // --- Game Logic ---
  const handleLockAnswer = async () => {
    if (guessedPosition === null) return;
    setIsLocked(true);

    try {
      const payload = {
        initialCards: initialLane,
        drawnCardId: drawnCard.id,
        guessedPosition: guessedPosition,
      };
      const result = await api.verifyDemo(payload);
      setRoundResult(result);

      if (result.wasCorrect) {
        const finalLane = [...initialLane, result.drawnCard].sort(
          (a, b) => a.index - b.index
        );
        setDisplayLane(finalLane);
        setSummaryLane(finalLane); // Set summary lane for a correct guess
      } else {
        setSummaryLane(initialLane); // Set summary lane for an incorrect guess
      }
    } catch (err) {
      setError("Could not verify your answer. Please try again.");
      console.error(err);
    }
  };

  // --- Timer Handler ---
  const handleTimeUp = async () => {
    if (isLocked) return;
    setIsLocked(true);

    try {
      const payload = {
        initialCards: initialLane,
        drawnCardId: drawnCard.id,
        guessedPosition: -1,
      };
      const result = await api.verifyDemo(payload);
      setRoundResult({ ...result, reason: "Time's Up!" });
      setSummaryLane(initialLane); // For a timeout, the summary is just the initial cards
    } catch (err) {
      setError("Could not retrieve game result. Please try again.");
      console.error(err);
    }
  };

  const playAgain = () => window.location.reload();
  const returnHome = () => navigate("/");

  // --- Render Logic ---
  if (isLoading)
    return <div className="loading-container">Loading Demo...</div>;
  if (error) return <div className="error-message">{error}</div>;

  const getModalTitle = () => {
    if (!roundResult) return "";
    if (roundResult.reason) return roundResult.reason;
    return roundResult.wasCorrect ? "You won!" : "You lost!";
  };

  const showTimer = !isLoading && !isLocked;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="game-page">
        <div className="game-header">
          <h1 className="game-title">Demo Round</h1>
          <p className="game-instructions">
            Drag the new card into its correct position in the lane.
          </p>
          <div className="game-status-bar">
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
                      isIndexVisible={isLocked && roundResult?.wasCorrect}
                    />
                  </Draggable>
                ) : (
                  <Card card={card} isIndexVisible={true} />
                )}
                {!isLocked && <DropZone id={`drop-${index + 1}`} />}
              </React.Fragment>
            ))}
          </div>

          {!isLocked && drawnCard && !isCardPlaced && (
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

        {isLocked && roundResult && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2
                className={
                  roundResult.wasCorrect ? "text-success" : "text-danger"
                }
              >
                {getModalTitle()}
              </h2>
              {roundResult.wasCorrect ? (
                <p>
                  Correct! The card's bad luck index was{" "}
                  <strong>{roundResult.drawnCard.index}</strong>.
                </p>
              ) : (
                <p>Better luck next time!</p>
              )}

              <div className="game-summary">
                <h4>Final Card Order:</h4>
                <div className="summary-lane">
                  {summaryLane.map((card) => (
                    <Card key={card.id} card={card} isIndexVisible={true} />
                  ))}
                </div>
              </div>

              <div className="modal-actions">
                <button onClick={playAgain} className="btn btn-primary">
                  Play Demo Again
                </button>
                <button onClick={returnHome} className="btn btn-secondary">
                  Return to Login
                </button>
              </div>
            </div>
          </div>
        )}

        {!isLocked && (
          <div className="game-actions">
            <button
              onClick={handleLockAnswer}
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

export default DemoGamePage;
