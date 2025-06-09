import express from "express";
import * as gameDAO from "../dao/gameDAO.mjs";

const router = express.Router();

// Get all games for a user
router.get("/user/:userId", async (req, res) => {
  try {
    const games = await gameDAO.getGamesByUserId(req.params.userId);
    res.json(games);
  } catch (err) {
    res.status(500).json({ error: "Failed to get games for user." });
  }
});

// Get a specific game by id (including rounds)
router.get("/:gameId", async (req, res) => {
  try {
    const game = await gameDAO.getGameWithRounds(req.params.gameId);
    if (!game) return res.status(404).json({ error: "Game not found." });
    res.json(game);
  } catch (err) {
    res.status(500).json({ error: "Failed to get game." });
  }
});

// Create a new game
router.post("/", async (req, res) => {
  try {
    const gameId = await gameDAO.createGame(req.body.userId);
    res.status(201).json({ id: gameId });
  } catch (err) {
    res.status(500).json({ error: "Failed to create game." });
  }
});

// Update a game (e.g. mark as won/lost)
router.put("/:gameId", async (req, res) => {
  try {
    const changes = await gameDAO.updateGameResult(
      req.params.gameId,
      req.body.won
    );
    res.json({ changes });
  } catch (err) {
    res.status(500).json({ error: "Failed to update game result." });
  }
});

export default router;
