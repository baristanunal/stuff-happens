import React, { useState, useEffect, useMemo } from "react";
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
import "../DemoGame.css"; // We'll create this for specific demo styles

// --- Reusable Draggable Component ---
const Draggable = ({ id, children, isLocked }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id,
    disabled: isLocked,
  });
  const style = {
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
  const [laneCards, setLaneCards] = useState([]);
  const [drawnCard, setDrawnCard] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [tempLane, setTempLane] = useState(null);
  const [guessedPosition, setGuessedPosition] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  const [roundResult, setRoundResult] = useState(null); // { wasCorrect, correctPosition, drawnCard }
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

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
        setDrawnCard(newCard);

        // Sort initial cards by index for correct display
        setLaneCards([...demoCards].sort((a, b) => a.index - b.index));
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
  };

  const handleDragOver = (event) => {
    const { over } = event;
    if (!over) {
      if (tempLane) setTempLane(null); // Clear preview if dragged out
      return;
    }

    const position = parseInt(String(over.id).split("-")[1]);
    if (guessedPosition !== position) {
      const newTempLane = [...laneCards];
      newTempLane.splice(position, 0, { ...drawnCard, isPlaceholder: true });
      setTempLane(newTempLane);
      setGuessedPosition(position);
    }
  };

  const handleDragEnd = (event) => {
    setActiveCard(null);
    if (!event.over) {
      // If dropped outside a valid zone, reset the preview
      setTempLane(null);
      setGuessedPosition(null);
    }
    // The guessedPosition is already set by onDragOver, so no need to set it again.
  };

  // --- Game Logic ---
  const handleLockAnswer = async () => {
    if (guessedPosition === null) return;
    setIsLocked(true); // Lock UI immediately

    try {
      const payload = {
        initialCards: laneCards,
        drawnCardId: drawnCard.id,
        guessedPosition: guessedPosition,
      };
      const result = await api.verifyDemo(payload);
      setRoundResult(result); // Store the entire result
    } catch (err) {
      setError("Could not verify your answer. Please try again.");
      console.error(err);
    }
  };

  const playAgain = () => window.location.reload();
  const returnHome = () => navigate("/");

  // --- Memoized lane for rendering to prevent re-renders ---
  const displayLane = useMemo(() => {
    if (isLocked && roundResult) {
      // Show the final, correct lane
      const finalLane = [...laneCards];
      finalLane.splice(roundResult.correctPosition, 0, roundResult.drawnCard);
      return finalLane;
    }
    if (tempLane) {
      // Show the temporary preview lane
      return tempLane;
    }
    // Show the initial lane
    return laneCards;
  }, [isLocked, roundResult, tempLane, laneCards]);

  // --- Render Logic ---
  if (isLoading)
    return <div className="loading-container">Loading Demo...</div>;
  if (error) return <div className="error-message">{error}</div>;

  const isCardInLane = tempLane !== null;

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
                isIndexVisible={card.id !== drawnCard.id || isLocked}
                isPlaceholder={card.isPlaceholder}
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
            {!isCardInLane && (
              <Draggable id={drawnCard.id} isLocked={isLocked}>
                <Card card={drawnCard} isIndexVisible={false} />
              </Draggable>
            )}
          </div>
        )}

        {/* --- Action Button --- */}
        {!isLocked && (
          <div className="game-actions">
            <button
              onClick={handleLockAnswer}
              disabled={!isCardInLane}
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
