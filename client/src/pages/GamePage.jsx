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
import "../DemoGame.css"; // Reusing the demo styles as they are very similar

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

// --- Main Game Page Component ---
const GamePage = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const initStarted = useRef(false);

  // State Management
  const [gameStatus, setGameStatus] = useState("loading"); // loading, playing, round-over, game-won, game-lost, error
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

  const sensors = useSensors(useSensor(PointerSensor));

  // --- Initial Game Setup ---
  useEffect(() => {
    if (initStarted.current) return;
    initStarted.current = true;

    const setupGame = async () => {
      try {
        // 1. Fetch 3 unique cards for the initial lane
        const initialCards = [];
        const drawnIds = new Set();
        while (initialCards.length < 3) {
          const newCard = await api.drawNewCardForGame(gameId);
          if (!drawnIds.has(newCard.id)) {
            initialCards.push(newCard);
            drawnIds.add(newCard.id);
          }
        }

        // 2. Register these cards as the initial hand (round 0)
        await api.createInitialRounds(
          gameId,
          initialCards.map((c) => c.id)
        );

        // 3. Get their full details to reveal indexes
        const detailedInitialCards = await Promise.all(
          initialCards.map((c) => api.getCardById(c.id))
        );

        const sortedInitial = [...detailedInitialCards].sort(
          (a, b) => a.index - b.index
        );
        setLaneCards(sortedInitial);
        setDisplayLane(sortedInitial);

        // 4. Draw the first card for the player to guess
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
  const processRoundResult = async (wasCorrect, revealedCard, guessedPos) => {
    const currentLives = wasCorrect ? lives : lives - 1;
    const currentRoundsWon = wasCorrect ? roundsWon + 1 : roundsWon;

    setLives(currentLives);
    setRoundsWon(currentRoundsWon);

    const correctLane = [...laneCards, revealedCard].sort(
      (a, b) => a.index - b.index
    );
    const correctPosition = correctLane.findIndex(
      (c) => c.id === revealedCard.id
    );

    if (wasCorrect) {
      setLaneCards(correctLane);
    }
    setDisplayLane(correctLane);

    // Check for game over conditions
    if (currentLives === 0) {
      setGameStatus("game-lost");
      await api.endGame(gameId, "lost", laneCards.length);
      setModalInfo({
        title: "Game Over",
        titleColor: "var(--accent-red)",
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
      await api.endGame(gameId, "won", correctLane.length);
      setModalInfo({
        title: "You Win!",
        titleColor: "var(--accent-green)",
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
      // Round is over, but game continues
      setGameStatus("round-over");
      setModalInfo({
        title: wasCorrect ? "Round Won!" : "Round Lost!",
        titleColor: wasCorrect ? "var(--accent-green)" : "var(--accent-red)",
        message: `The card's index was <strong>${
          revealedCard.index
        }</strong>. You have ${currentLives} ${
          currentLives === 1 ? "life" : "lives"
        } left.`,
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
    handleLockAnswer(true); // Pass a flag to indicate timeout
  };

  const handleLockAnswer = async (isTimeout = false) => {
    if (guessedPosition === null && !isTimeout) return;
    setIsLocked(true);

    try {
      const revealedCard = await api.getCardById(drawnCard.id);
      const correctLane = [...laneCards, revealedCard].sort(
        (a, b) => a.index - b.index
      );
      const correctPosition = correctLane.findIndex(
        (c) => c.id === revealedCard.id
      );
      const wasCorrect = !isTimeout && guessedPosition === correctPosition;

      const { roundId } = await api.createRound(
        gameId,
        drawnCard.id,
        nextRoundNumber
      );
      await api.updateRound(roundId, wasCorrect, guessedPosition);

      processRoundResult(wasCorrect, revealedCard, guessedPosition);
    } catch (err) {
      console.error(err);
      setGameStatus("error");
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
    setModalInfo({ title: "" }); // Hide modal
    try {
      const newDrawnCard = await api.drawNewCardForGame(gameId);
      const { nextRoundNumber } = await api.getNextRoundNumber(gameId);

      setDrawnCard(newDrawnCard);
      setNextRoundNumber(nextRoundNumber);

      // Reset round state
      setDisplayLane(laneCards);
      setGuessedPosition(null);
      setIsCardPlaced(false);
      setIsLocked(false);
      setGameStatus("playing");
    } catch (err) {
      console.error(err);
      setGameStatus("error");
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
        {showTimer && (
          <Timer duration={30} onTimeUp={handleTimeUp} isPaused={isLocked} />
        )}
        <div
          className="game-hud"
          style={{
            position: "absolute",
            top: "2rem",
            left: "50%",
            transform: "translateX(-50%)",
          }}
        >
          <Lives count={lives} total={3} />
        </div>

        <h1 className="game-title" style={{ marginTop: "4rem" }}>
          Game On!
        </h1>
        <p className="game-instructions">
          Place the new card correctly. Win 3 rounds to win the game!
        </p>

        <div className="game-lane">
          {!isLocked && <DropZone id="drop-0" />}
          {displayLane.map((card, index) => (
            <React.Fragment key={card.id}>
              <Card card={card} isIndexVisible={true} />
              {!isLocked && <DropZone id={`drop-${index + 1}`} />}
            </React.Fragment>
          ))}
        </div>

        {(gameStatus === "round-over" ||
          isGameOver ||
          gameStatus === "error") && (
          <ResultModal
            title={modalInfo.title}
            titleColor={modalInfo.titleColor}
            message={modalInfo.message}
            buttons={modalInfo.buttons}
          />
        )}

        {!isLocked && drawnCard && !isCardPlaced && (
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
