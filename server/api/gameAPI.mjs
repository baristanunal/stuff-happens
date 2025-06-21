// server/api/gameAPI.mjs

import express from "express";
import * as gameDAO from "../dao/gameDAO.mjs";
import { isLoggedIn } from "../middleware/authCheck.mjs";

const router = express.Router();

// Create a new game
router.post("/", isLoggedIn, async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const gameId = await gameDAO.createGame(userId);
    res.status(201).json({ gameId });
  } catch (err) {
    next(err);
  }
});

// Get games + rounds for user
router.get("/with-rounds", isLoggedIn, async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const gamesWithRounds = await gameDAO.getGamesWithRoundsByUser(userId);
    res.json(gamesWithRounds);
  } catch (err) {
    next(err);
  }
});

// End a game
router.post("/:id/end", isLoggedIn, async (req, res, next) => {
  try {
    const { result, totalCards } = req.body;
    await gameDAO.endGame(req.params.id, result, totalCards);
    res.status(200).json({ message: "Game ended" });
  } catch (err) {
    next(err);
  }
});

// Get one game by ID
router.get("/:id", isLoggedIn, async (req, res, next) => {
  try {
    const game = await gameDAO.getGameById(req.params.id);
    if (!game) return res.status(404).json({ error: "Game not found" });
    res.json(game);
  } catch (err) {
    next(err);
  }
});

// Get all games by current user
router.get("/", isLoggedIn, async (req, res, next) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: "Not authenticated" });

    const games = await gameDAO.getGamesByUser(userId);
    res.json(games);
  } catch (err) {
    next(err);
  }
});

// Abort an ongoing game
router.post("/:id/abort", isLoggedIn, async (req, res, next) => {
  try {
    await gameDAO.abortGame(req.params.id);
    // sendBeacon expects a 200-level response, but doesn't process the body.
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
