// server/api/demoAPI.mjs

import express from "express";
import * as cardDAO from "../dao/cardDAO.mjs";

const router = express.Router();

// Get 3 random cards to start a demo game
router.get("/start", async (req, res, next) => {
  try {
    const allCards = await cardDAO.getAllCards();

    // 1. First, create a new array of unique cards.
    // This prevents any possibility of duplicates, even if the database had them.
    // We use a Map keyed by card.id to automatically handle uniqueness.
    const uniqueCards = Array.from(
      new Map(allCards.map((card) => [card.id, card])).values()
    );

    // 2. Shuffle the now-guaranteed-unique array of cards.
    const shuffled = uniqueCards.sort(() => 0.5 - Math.random());

    // 3. Take the first 3 cards from the shuffled, unique set.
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

    // Create the base response object.
    const responsePayload = {
      wasCorrect: wasCorrect,
      drawnCard: cardToReturn,
    };

    // Conditionally add the secret information ONLY if the guess was correct.
    if (wasCorrect) {
      cardToReturn.index = drawnCard.index;
      responsePayload.correctPosition = correctPosition;
    }

    // Send the final, secure payload.
    res.json(responsePayload);
  } catch (err) {
    next(err);
  }
});

export default router;
