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
    const { id, title, image } = randomCard;
    res.json({ id, title, image });
  } catch (err) {
    next(err);
  }
});

// Verify the user's guess for the demo round.
router.post("/verify", async (req, res, next) => {
  try {
    const { initialCards, drawnCardId, guessedPosition } = req.body;

    const drawnCard = await cardDAO.getCardById(drawnCardId);
    if (!drawnCard) {
      return res.status(404).json({ error: "Drawn card not found." });
    }

    const lane = [...initialCards, drawnCard].sort((a, b) => a.index - b.index);
    const correctPosition = lane.findIndex((card) => card.id === drawnCard.id);

    const wasCorrect = guessedPosition === correctPosition;

    // Create a card object to return that is safe by default.
    const cardToReturn = {
      id: drawnCard.id,
      title: drawnCard.title,
      image: drawnCard.image,
    };

    // Only add the secret index if the guess was correct.
    if (wasCorrect) {
      cardToReturn.index = drawnCard.index;
    }

    res.json({
      wasCorrect: wasCorrect,
      correctPosition: correctPosition,
      drawnCard: cardToReturn, // Send the safe object, not the original.
    });
  } catch (err) {
    next(err);
  }
});

export default router;
