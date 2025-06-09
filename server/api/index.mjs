import express from "express";

import cardAPI from "./cardAPI.mjs";
import gameAPI from "./gameAPI.mjs";
import roundAPI from "./roundAPI.mjs";
import userAPI from "./userAPI.mjs";

const router = express.Router();

router.use("/cards", cardAPI);
router.use("/games", gameAPI);
router.use("/rounds", roundAPI);
router.use("/users", userAPI);

export default router;
