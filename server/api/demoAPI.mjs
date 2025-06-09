import express from "express";
import * as cardDAO from "../dao/cardDAO.mjs";

const router = express.Router();

// Start a demo game — returns 3 random cards
router.get("/start", async (req, res, next) => {
  try {
    const allCards = await cardDAO.getAllCards();
    const shuffled = allCards.sort(() => Math.random() - 0.5);
    const demoCards = shuffled.slice(0, 3);
    res.json({ demoCards });
  } catch (err) {
    next(err);
  }
});

// Draw one final card for demo round
router.get("/draw", async (req, res, next) => {
  try {
    const allCards = await cardDAO.getAllCards();
    const randomCard = allCards[Math.floor(Math.random() * allCards.length)];
    res.json(randomCard);
  } catch (err) {
    next(err);
  }
});

export default router;
