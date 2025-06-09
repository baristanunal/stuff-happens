import express from "express";
import * as userDAO from "../dao/userDAO.mjs";

const router = express.Router();

// Login
router.post("/login", async (req, res, next) => {
  const { email, password } = req.body;

  try {
    const user = await userDAO.getUser(email, password);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    req.login(user, (err) => {
      if (err) return next(err);
      return res.json(user);
    });
  } catch (err) {
    return res.status(500).json({ error: "Authentication error." });
  }
});

// Get current session user
router.get("/me", (req, res) => {
  if (req.isAuthenticated()) res.json(req.user);
  else res.status(401).json({ error: "Not authenticated" });
});

// Logout
router.post("/logout", (req, res) => {
  req.logout(() => {
    res.status(200).json({ message: "Logged out" });
  });
});

export default router;
