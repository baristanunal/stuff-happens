import express from "express";
import * as roundDAO from "../dao/roundDAO.mjs";

const router = express.Router();

// Get all rounds for a game
router.get("/game/:gameId", async (req, res) => {
  try {
    const rounds = await roundDAO.getRoundsByGameId(req.params.gameId);
    res.json(rounds);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch rounds for game." });
  }
});

// Add a new round
router.post("/", async (req, res) => {
  const { gameId, roundNumber, cardId, result, guessedIndex } = req.body;

  try {
    const roundId = await roundDAO.createRound(
      gameId,
      roundNumber,
      cardId,
      result,
      guessedIndex
    );
    res.status(201).json({ id: roundId });
  } catch (err) {
    res.status(500).json({ error: "Failed to add round." });
  }
});

export default router;
