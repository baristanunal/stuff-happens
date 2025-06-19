import express from "express";
import { isLoggedIn } from "../middleware/authCheck.mjs";
import * as roundDAO from "../dao/roundDAO.mjs";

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
    const card = await roundDAO.drawNewCard(req.params.gameId);
    if (!card) return res.status(404).json({ error: "No cards left to draw" });
    res.json(card);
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
    res.json(cards);
  } catch (err) {
    next(err);
  }
});

export default router;
