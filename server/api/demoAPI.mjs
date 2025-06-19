// server/api/demoAPI.mjs

import express from "express";
import * as cardDAO from "../dao/cardDAO.mjs";

const router = express.Router();

// Get 3 random cards to start a demo game
router.get("/start", async (req, res, next) => {
  try {
    const allCards = await cardDAO.getAllCards();
    const shuffled = allCards.sort(() => 0.5 - Math.random());
    const demoCards = shuffled.slice(0, 3);
    res.json({ demoCards });
  } catch (err) {
    next(err);
  }
});

// Draw one new card, excluding cards the user already has.
// The client should provide the IDs of existing cards in a query param.
// Example: /api/demo/draw?exclude=1,5,22
router.get("/draw", async (req, res, next) => {
  try {
    const excludedIds = req.query.exclude
      ? req.query.exclude.split(",").map((id) => parseInt(id, 10))
      : [];

    const allCards = await cardDAO.getAllCards();

    const availableCards = allCards.filter(
      (card) => !excludedIds.includes(card.id)
    );

    if (availableCards.length === 0) {
      return res.status(404).json({ error: "No more unique cards to draw." });
    }

    const randomCard =
      availableCards[Math.floor(Math.random() * availableCards.length)];

    // IMPORTANT: Return the card WITHOUT its index to hide the answer from the client.
    const { id, title, image } = randomCard;
    res.json({ id, title, image });
  } catch (err) {
    next(err);
  }
});

// New endpoint to verify the user's guess for the demo round.
router.post("/verify", async (req, res, next) => {
  try {
    const { initialCards, drawnCardId, guessedPosition } = req.body;

    // 1. Get the full details of the drawn card from the database to get the real index
    const drawnCard = await cardDAO.getCardById(drawnCardId);
    if (!drawnCard) {
      return res.status(404).json({ error: "Drawn card not found." });
    }

    // 2. Prepare for verification
    const lane = [...initialCards, drawnCard].sort((a, b) => a.index - b.index);
    const correctPosition = lane.findIndex((card) => card.id === drawnCard.id);

    // 3. Check if the guess was correct
    const wasCorrect = guessedPosition === correctPosition;

    // 4. Send the result back, including the full card details now that the round is over.
    res.json({
      wasCorrect: wasCorrect,
      correctPosition: correctPosition,
      drawnCard: drawnCard, // Send the full card with index
    });
  } catch (err) {
    next(err);
  }
});

export default router;
