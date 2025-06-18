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
import "../DemoGame.css";

// --- Reusable Draggable Component ---
const Draggable = ({ id, children, isLocked, isDragging }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
    disabled: isLocked,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    cursor: isLocked ? "default" : "grab",
    opacity: isDragging ? 0 : 1, // Hide the original when dragging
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
    setActiveCard(drawnCard);
    // If card is already in the lane, remove it for the drag operation
    if (isCardPlaced) {
      setDisplayLane(initialLane);
    }
  };

  const handleDragOver = (event) => {
    const { over } = event;
    if (over) {
      const position = parseInt(String(over.id).split("-")[1]);
      setGuessedPosition(position);
    } else {
      setGuessedPosition(null);
    }
  };

  const handleDragEnd = (event) => {
    setActiveCard(null);
    if (event.over && guessedPosition !== null) {
      // Drop was successful, update the display lane
      const newDisplayLane = [...initialLane];
      newDisplayLane.splice(guessedPosition, 0, drawnCard);
      setDisplayLane(newDisplayLane);
      setIsCardPlaced(true);
    } else {
      // Drop was cancelled or invalid
      setDisplayLane(initialLane);
      setIsCardPlaced(false);
      setGuessedPosition(null);
    }
  };

  // --- Game Logic ---
  const handleLockAnswer = async () => {
    if (guessedPosition === null) return;
    setIsLocked(true); // Lock UI immediately

    try {
      const payload = {
        initialCards: initialLane,
        drawnCardId: drawnCard.id,
        guessedPosition: guessedPosition,
      };
      const result = await api.verifyDemo(payload);
      setRoundResult(result); // Store the entire result

      // Show the final, correct lane
      const finalLane = [...initialLane];
      finalLane.splice(result.correctPosition, 0, result.drawnCard);
      setDisplayLane(finalLane);
    } catch (err) {
      setError("Could not verify your answer. Please try again.");
      console.error(err);
    }
  };

  const playAgain = () => window.location.reload();
  const returnHome = () => navigate("/");

  // --- Render Logic ---
  if (isLoading)
    return <div className="loading-container">Loading Demo...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="game-page">
        <h1 className="game-title">Demo Round</h1>
        <p className="game-instructions">
          Drag the new card from the bottom into its correct position in the
          lane.
        </p>

        {/* --- The Lane --- */}
        <div className="game-lane">
          {!isLocked && <DropZone id="drop-0" />}
          {displayLane.map((card, index) => (
            <React.Fragment key={card.id}>
              <Card
                card={card}
                isIndexVisible={card.id !== drawnCard?.id || isLocked}
              />
              {!isLocked && <DropZone id={`drop-${index + 1}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* --- Result Modal --- */}
        {isLocked && roundResult && (
          <div className="modal-overlay">
            <div className="modal-content">
              <h2
                className={
                  roundResult.wasCorrect ? "text-success" : "text-danger"
                }
              >
                {roundResult.wasCorrect ? "Correct!" : "Wrong!"}
              </h2>
              <p>
                The card's bad luck index was{" "}
                <strong>{roundResult.drawnCard.index}</strong>.
              </p>
              <div className="modal-actions">
                <button onClick={playAgain} className="btn btn-primary">
                  Play Again
                </button>
                <button onClick={returnHome} className="btn btn-secondary">
                  Return to Home
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- Drawn Card Area --- */}
        {!isLocked && drawnCard && (
          <div className="drawn-card-container">
            <Draggable
              id={drawnCard.id}
              isLocked={isLocked}
              isDragging={!!activeCard}
            >
              <Card card={drawnCard} isIndexVisible={false} />
            </Draggable>
          </div>
        )}

        {/* --- Action Button --- */}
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
