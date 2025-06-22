// server/api/roundAPI.mjs

import express from "express";
import { isLoggedIn } from "../middleware/authCheck.mjs";
import * as roundDAO from "../dao/roundDAO.mjs";
import * as cardDAO from "../dao/cardDAO.mjs";
import { Card } from "../models/models.mjs";

const router = express.Router();

// Create initial rounds (round 0) — expects an array of cardIds
router.post("/initial", isLoggedIn, async (req, res, next) => {
  try {
    const { gameId, cardIds } = req.body;
    await roundDAO.createInitialRounds(gameId, cardIds);
    res.status(201).json({ message: "Initial rounds created" });
  } catch (err) {
    next(err);
  }
});

// Draw a new card (not yet played)
router.get("/draw/:gameId", isLoggedIn, async (req, res, next) => {
  try {
    // Get the optional 'exclude' query param (e.g., ?exclude=1,5,10)
    const { exclude } = req.query;
    const excludeIds = exclude ? exclude.split(",") : [];

    const card = await roundDAO.drawNewCard(req.params.gameId, excludeIds);

    if (!card) return res.status(404).json({ error: "No cards left to draw" });

    const { id, title, image } = card;
    res.json({ id, title, image });
  } catch (err) {
    next(err);
  }
});

// Submit a guess for a drawn card
router.post("/submit-guess", isLoggedIn, async (req, res, next) => {
  try {
    const { gameId, cardId, guessedPosition, roundNumber } = req.body;

    const drawnCard = await cardDAO.getCardById(cardId);
    if (!drawnCard) {
      return res.status(404).json({ error: "Drawn card not found." });
    }

    const laneCardsRaw = await roundDAO.getLaneCardsForGame(gameId);
    const laneCards = laneCardsRaw.map(
      (c) => new Card(c.id, c.title, c.image, c.cardIndex)
    );

    const correctLane = [...laneCards, drawnCard].sort(
      (a, b) => a.index - b.index
    );
    const correctPosition = correctLane.findIndex((c) => c.id === drawnCard.id);
    const wasCorrect = guessedPosition === correctPosition;

    const roundId = await roundDAO.createRound(gameId, cardId, roundNumber);
    await roundDAO.updateRoundOutcome(roundId, wasCorrect, guessedPosition);

    const revealedCardData = {
      id: drawnCard.id,
      title: drawnCard.title,
      image: drawnCard.image,
    };

    if (wasCorrect) {
      revealedCardData.index = drawnCard.index;
    }

    res.status(200).json({ wasCorrect, revealedCard: revealedCardData });
  } catch (err) {
    next(err);
  }
});

// Create a new round (not initial)
router.post("/", isLoggedIn, async (req, res, next) => {
  try {
    const { gameId, cardId, roundNumber } = req.body;
    const roundId = await roundDAO.createRound(gameId, cardId, roundNumber);
    res.status(201).json({ roundId });
  } catch (err) {
    next(err);
  }
});

// Update round outcome
router.patch("/:roundId", isLoggedIn, async (req, res, next) => {
  try {
    const { guessedCorrectly, guessedPosition } = req.body;
    await roundDAO.updateRoundOutcome(
      req.params.roundId,
      guessedCorrectly,
      guessedPosition
    );
    res.status(200).json({ message: "Round updated" });
  } catch (err) {
    next(err);
  }
});

// Get all rounds in a game
router.get("/game/:gameId", isLoggedIn, async (req, res, next) => {
  try {
    const rounds = await roundDAO.getRoundsByGame(req.params.gameId);
    res.json(rounds);
  } catch (err) {
    next(err);
  }
});

// Get played card IDs for game
router.get("/played/:gameId", isLoggedIn, async (req, res, next) => {
  try {
    const ids = await roundDAO.getPlayedCardIdsForGame(req.params.gameId);
    res.json(ids);
  } catch (err) {
    next(err);
  }
});

// Get failed attempt count
router.get("/failures/:gameId", isLoggedIn, async (req, res, next) => {
  try {
    const count = await roundDAO.getFailedAttemptsCount(req.params.gameId);
    res.json({ failedAttempts: count });
  } catch (err) {
    next(err);
  }
});

// Get next round number
router.get("/next-number/:gameId", isLoggedIn, async (req, res, next) => {
  try {
    const number = await roundDAO.getNextRoundNumber(req.params.gameId);
    res.json({ nextRoundNumber: number });
  } catch (err) {
    next(err);
  }
});

// Get all revealed cards currently in the lane for a game
router.get("/lane-cards/:gameId", isLoggedIn, async (req, res, next) => {
  try {
    const cards = await roundDAO.getLaneCardsForGame(req.params.gameId);
    const cardModels = cards.map(
      (c) => new Card(c.id, c.title, c.image, c.cardIndex)
    );
    res.json(cardModels);
  } catch (err) {
    next(err);
  }
});

export default router;
