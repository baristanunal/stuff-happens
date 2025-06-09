import express from "express";
import * as cardDAO from "../dao/cardDAO.mjs";

const router = express.Router();

// Get card by ID
router.get("/:id", async (req, res, next) => {
  try {
    const card = await cardDAO.getCardById(req.params.id);
    if (!card) return res.status(404).json({ error: "Card not found" });
    res.json(card);
  } catch (err) {
    next(err);
  }
});

// Get all cards (admin/debug)
router.get("/", async (_req, res, next) => {
  try {
    const cards = await cardDAO.getAllCards();
    res.json(cards);
  } catch (err) {
    next(err);
  }
});

export default router;
