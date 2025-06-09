import express from "express";
import * as cardDAO from "../dao/cardDAO.mjs";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const cards = await cardDAO.getAllCards();
    res.json(cards);
  } catch (err) {
    res.status(500).json({ error: "Failed to retrieve cards." });
  }
});

export default router;
