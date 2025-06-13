// client/src/pages/DemoGamePage.jsx

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  DndContext,
  useDraggable,
  useDroppable,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import * as api from "../api";
import Card from "../components/Card.jsx";

const Draggable = ({ id, children }) => {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id });
  const style = {
    transform: CSS.Transform.toString(transform),
    cursor: "grab",
  };
  return (
    <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
      {children}
    </div>
  );
};

const DropZone = ({ id }) => {
  const { setNodeRef, isOver } = useDroppable({ id });
  const style = {
    backgroundColor: isOver ? "rgba(0, 123, 255, 0.1)" : "transparent",
    borderColor: isOver ? "rgba(0, 123, 255, 0.5)" : "transparent",
  };
  return <div ref={setNodeRef} className="drop-zone" style={style} />;
};

const DemoGamePage = () => {
  const navigate = useNavigate();

  const [laneCards, setLaneCards] = useState([]);
  const [drawnCard, setDrawnCard] = useState(null);
  const [tempLane, setTempLane] = useState(null);
  const [guessedPosition, setGuessedPosition] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
  // --- FIX: This state will now hold the entire result object from the API ---
  const [roundResult, setRoundResult] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeCard, setActiveCard] = useState(null);

  const sensors = useSensors(useSensor(PointerSensor));

  useEffect(() => {
    const setupDemo = async () => {
      setIsLoading(true);
      setError("");
      try {
        const response = await api.startDemo();
        const initialCards = response.demoCards;
        const sortedInitial = [...initialCards].sort(
          (a, b) => a.cardIndex - b.cardIndex
        );
        setLaneCards(sortedInitial);

        const initialCardIds = initialCards.map((c) => c.id);
        const newCard = await api.drawDemoCard(initialCardIds);
        setDrawnCard(newCard);
      } catch (err) {
        setError("Failed to load the demo game. Please try again.");
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };
    setupDemo();
  }, []);

  function handleDragStart(event) {
    if (event.active.id === drawnCard?.id) {
      setActiveCard(drawnCard);
    }
  }

  function handleDragEnd(event) {
    setActiveCard(null);
    const { active, over } = event;

    if (!drawnCard || active.id !== drawnCard.id) return;
    if (!over) {
      setTempLane(null);
      setGuessedPosition(null);
      return;
    }

    const position = parseInt(String(over.id).split("-")[1]);
    const newTempLane = [...laneCards];
    newTempLane.splice(position, 0, drawnCard);
    setTempLane(newTempLane);
    setGuessedPosition(position);
  }

  const handleLockAnswer = async () => {
    if (guessedPosition === null) return;

    try {
      const payload = {
        initialCards: laneCards,
        drawnCardId: drawnCard.id,
        guessedPosition: guessedPosition,
      };
      const result = await api.verifyDemo(payload);

      // --- FIX: Store the entire result object ---
      // This avoids race conditions and ensures the modal has all the data it needs.
      setRoundResult(result);
      setIsLocked(true); // Lock the screen after the result is received
    } catch (err) {
      setError("Could not verify your answer. Please try again.");
      console.error(err);
    }
  };

  const playAgain = () => window.location.reload();
  const returnHome = () => navigate("/");

  if (isLoading)
    return <div className="loading-container">Loading Demo...</div>;
  if (error) return <div className="error-message">{error}</div>;

  // --- FIX: Determine which lane to display based on the game state ---
  let displayLane;
  if (isLocked && roundResult) {
    // After locking, show the *correct* final lane
    const finalLane = [...laneCards];
    finalLane.splice(roundResult.correctPosition, 0, roundResult.drawnCard);
    displayLane = finalLane;
  } else {
    // Before locking, show the temporary preview lane or the initial lane
    displayLane = tempLane || laneCards;
  }

  const isCardInLane = tempLane !== null;

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="game-page">
        <h2>Demo Round</h2>
        <p>Drag the new card into its correct position in the lane of pain!</p>

        <div className="game-lane">
          {!isLocked && <DropZone id="drop-0" />}
          {displayLane.map((card, index) => (
            <React.Fragment key={card.id}>
              {drawnCard && card.id === drawnCard.id ? (
                <Draggable id={card.id}>
                  {/* --- FIX: Index for the new card is only visible when locked --- */}
                  <Card card={card} isIndexVisible={isLocked} />
                </Draggable>
              ) : (
                // --- FIX: Original lane cards always show their index ---
                <Card card={card} isIndexVisible={true} />
              )}
              {!isLocked && <DropZone id={`drop-${index + 1}`} />}
            </React.Fragment>
          ))}
        </div>

        {isLocked && roundResult && (
          <div className="modal-overlay">
            <div className="modal-content">
              {/* --- FIX: Use data from the result object --- */}
              <h2>{roundResult.wasCorrect ? "Correct!" : "Wrong!"}</h2>
              <p>
                The card's bad luck index is{" "}
                <strong>{roundResult.drawnCard.cardIndex}</strong>.
              </p>
              <div className="modal-actions">
                <button onClick={playAgain} className="button-primary">
                  Play Demo Again
                </button>
                <button onClick={returnHome} className="button-secondary">
                  Return to Home
                </button>
              </div>
            </div>
          </div>
        )}

        {!isLocked && drawnCard && !isCardInLane && (
          <div className="drawn-card-area">
            <h3>Card to Place:</h3>
            <Draggable id={drawnCard.id}>
              <Card card={drawnCard} isIndexVisible={false} />
            </Draggable>
          </div>
        )}

        <div className="game-actions">
          {!isLocked && (
            <button
              onClick={handleLockAnswer}
              disabled={guessedPosition === null}
              className="button-primary"
            >
              Lock Answer
            </button>
          )}
        </div>
      </div>

      <DragOverlay>
        {activeCard ? <Card card={activeCard} isIndexVisible={false} /> : null}
      </DragOverlay>
    </DndContext>
  );
};

export default DemoGamePage;
