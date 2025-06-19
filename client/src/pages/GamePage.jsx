// client/src/pages/GamePage.jsx

import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  horizontalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import * as api from "../api";
import Card from "../components/Card";
import Timer from "../components/Timer";
import Lives from "../components/Lives";
import ResultModal from "../components/ResultModal";
import "../DemoGame.css";

// --- New SortableCard Component ---
// This wraps our Card and gives it sortable properties via dnd-kit
const SortableCard = ({ card, isIndexVisible, isLast }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    cursor: "grab",
  };

  // Add a class to the last card for styling
  const cardContainerClass = isLast ? "drawn-card-wrapper" : "";

  return (
    <div className={cardContainerClass}>
      <div ref={setNodeRef} style={style} {...attributes} {...listeners}>
        <Card card={card} isIndexVisible={isIndexVisible} />
      </div>
    </div>
  );
};

// --- Main Game Page Component ---
const GamePage = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const initStarted = useRef(false);

  // State Management
  const [gameStatus, setGameStatus] = useState("loading");
  const [laneCards, setLaneCards] = useState([]); // The confirmed, sorted cards
  const [currentLane, setCurrentLane] = useState([]); // The visible lane, including the card being guessed
  const [drawnCard, setDrawnCard] = useState(null);
  const [activeCard, setActiveCard] = useState(null);
  const [isLocked, setIsLocked] = useState(false);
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

        const firstCardToPlay = await api.drawNewCardForGame(gameId);
        setDrawnCard(firstCardToPlay);
        setCurrentLane([...sortedInitial, firstCardToPlay]);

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
  const processRoundResult = async (wasCorrect, revealedCard) => {
    const currentLives = wasCorrect ? lives : lives - 1;
    const currentRoundsWon = wasCorrect ? roundsWon + 1 : roundsWon;

    setLives(currentLives);
    setRoundsWon(currentRoundsWon);

    const newLaneCards = [...laneCards, revealedCard].sort(
      (a, b) => a.index - b.index
    );

    // Optimistically update the lane for the UI
    if (wasCorrect) {
      setLaneCards(newLaneCards);
    }
    setCurrentLane(newLaneCards);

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
      await api.endGame(gameId, "won", newLaneCards.length);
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
    handleLockAnswer(true);
  };

  const handleLockAnswer = async (isTimeout = false) => {
    setIsLocked(true);
    const guessedPosition = currentLane.findIndex((c) => c.id === drawnCard.id);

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

      processRoundResult(wasCorrect, revealedCard);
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
    setModalInfo({ title: "" });
    try {
      const newLaneFromApi = await api.getLaneCards(gameId);
      const sortedLane = newLaneFromApi.sort(
        (a, b) => (a.index ?? a.cardIndex) - (b.index ?? b.cardIndex)
      );
      setLaneCards(sortedLane);

      const newDrawnCard = await api.drawNewCardForGame(gameId);
      const { nextRoundNumber: newRoundNum } = await api.getNextRoundNumber(
        gameId
      );

      setDrawnCard(newDrawnCard);
      setNextRoundNumber(newRoundNum);
      setCurrentLane([...sortedLane, newDrawnCard]);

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
    const { active } = event;
    const card = currentLane.find((c) => c.id === active.id);
    setActiveCard(card);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveCard(null);

    if (over && active.id !== over.id) {
      setCurrentLane((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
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
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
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
          Arrange the cards in the correct order of bad luck!
        </p>

        {/* FIX: New container for centering the game board */}
        <div className="game-board-container">
          <div className="game-lane">
            <SortableContext
              items={currentLane.map((c) => c.id)}
              strategy={horizontalListSortingStrategy}
              disabled={isLocked}
            >
              {currentLane.map((card, index) => {
                const isIndexVisible = card.id !== drawnCard?.id;
                const isLastCard = index === currentLane.length - 1;
                return (
                  <SortableCard
                    key={card.id}
                    card={card}
                    isIndexVisible={isIndexVisible}
                    isLast={isLastCard && !isLocked}
                  />
                );
              })}
            </SortableContext>
          </div>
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

        {!isLocked && (
          <div className="game-actions">
            <button
              onClick={() => handleLockAnswer(false)}
              className="btn btn-lg btn-success"
            >
              Lock Answer
            </button>
          </div>
        )}
      </div>

      <DragOverlay>
        {activeCard ? (
          <Card
            card={activeCard}
            isIndexVisible={activeCard.id !== drawnCard?.id}
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default GamePage;
