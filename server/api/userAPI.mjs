import express from "express";
import * as userDAO from "../dao/userDAO.mjs";

const router = express.Router();

// Login
router.post("/login", async (req, res, next) => {
  const { username, password } = req.body;

  try {
    const user = await userDAO.getUserByUsername(username, password);
    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    req.login(user, (err) => {
      if (err) return next(err);
      return res.json(user);
    });
  } catch (err) {
    next(err);
  }
});

// Get current session user
router.get("/me", (req, res) => {
  if (req.isAuthenticated()) {
    res.json(req.user);
  } else {
    // Return a 200 status with null to avoid a console error on the client
    // for an expected "not logged in" state.
    res.status(200).json(null);
  }
});

// Logout
router.post("/logout", (req, res) => {
  req.logout(() => {
    res.status(200).json({ message: "Logged out" });
  });
});

export default router;
