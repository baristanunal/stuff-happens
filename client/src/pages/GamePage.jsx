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
import { useAuth } from "../contexts/AuthContext";
import Card from "../components/Card";
import Timer from "../components/Timer";
import Lives from "../components/Lives";
import ResultModal from "../components/ResultModal";
import "../App.css";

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
const DropZone = ({ id }) => {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      className={`drop-zone ${isOver ? "drop-zone-over" : ""}`}
    />
  );
};

const GamePage = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { setActiveGameId } = useAuth();
  const initStarted = useRef(false);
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
  const gameStatusRef = useRef(gameStatus);
  useEffect(() => {
    gameStatusRef.current = gameStatus;
  }, [gameStatus]);

  useEffect(() => {
    setActiveGameId(gameId);
    return () => {
      setActiveGameId(null);
      if (
        gameStatusRef.current === "playing" ||
        gameStatusRef.current === "loading-next"
      ) {
        const url = `http://localhost:3001/api/games/${gameId}/abort`;
        navigator.sendBeacon(url);
      }
    };
  }, [gameId, setActiveGameId]);

  useEffect(() => {
    if (initStarted.current) return;
    initStarted.current = true;
    const setupGame = async () => {
      try {
        const initialLane = await api.getLaneCards(gameId);
        if (initialLane.length < 3) {
          const initialCardsToDraw = 3 - initialLane.length;
          const drawnCards = [];
          const drawnCardIds = []; // Keep track of IDs drawn in this session

          for (let i = 0; i < initialCardsToDraw; i++) {
            // Pass the already drawn IDs to prevent duplicates
            const newCard = await api.drawNewCardForGame(gameId, drawnCardIds);
            drawnCards.push(newCard);
            drawnCardIds.push(newCard.id); // Add the new ID to our tracking list
          }
          await api.createInitialRounds(
            gameId,
            drawnCards.map((c) => c.id)
          );
        }

        const currentLane = await api.getLaneCards(gameId);
        const sortedInitial = [...currentLane].sort(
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

  const processRoundResult = (wasCorrect, revealedCard, isTimeout) => {
    const currentLives = wasCorrect ? lives : lives - 1;
    const currentRoundsWon = wasCorrect ? roundsWon + 1 : roundsWon;
    let title = wasCorrect ? "Round Won!" : "Wrong Prediction!";
    if (isTimeout) title = "Time's Up!";
    const titleClassName = wasCorrect ? "text-success" : "text-danger";

    setLives(currentLives);
    setRoundsWon(currentRoundsWon);

    if (wasCorrect) {
      const finalLaneWithNewCard = [...laneCards, revealedCard].sort(
        (a, b) => a.index - b.index
      );
      setLaneCards(finalLaneWithNewCard);
      setDisplayLane(finalLaneWithNewCard);
    }

    if (currentLives === 0) {
      setGameStatus("game-lost");
      api.endGame(gameId, "lost", laneCards.length);
      setDisplayLane(laneCards);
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
      const finalLane = wasCorrect
        ? [...laneCards, revealedCard].sort((a, b) => a.index - b.index)
        : laneCards;
      api.endGame(gameId, "won", finalLane.length);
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
        ? `Correct! The card's index was <strong>${revealedCard.index}</strong>.`
        : "Better luck next time!";
      setModalInfo({
        title,
        message,
        titleClassName,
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
    if (guessedPosition === null && !isTimeout) return;
    setIsLocked(true);

    try {
      const positionToSend = isTimeout ? -1 : guessedPosition;

      const { wasCorrect, revealedCard } = await api.submitGuess(
        gameId,
        drawnCard.id,
        positionToSend,
        nextRoundNumber
      );

      setRoundOutcome({ wasCorrect });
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
      const sortedLane = newLaneFromApi.sort((a, b) => a.index - b.index);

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

  const handleDragStart = (event) => {
    // ... function continues as before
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
        {(gameStatus === "round-over" || gameStatus === "error") && (
          <ResultModal
            title={modalInfo.title}
            message={modalInfo.message}
            buttons={modalInfo.buttons}
            titleClassName={modalInfo.titleClassName}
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
