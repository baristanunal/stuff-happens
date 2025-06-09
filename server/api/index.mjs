import express from "express";
import cardAPI from "./cardAPI.mjs";
import gameAPI from "./gameAPI.mjs";
import roundAPI from "./roundAPI.mjs";
import userAPI from "./userAPI.mjs";
import demoAPI from "./demoAPI.mjs";

const router = express.Router();

router.use("/cards", cardAPI);
router.use("/games", gameAPI);
router.use("/rounds", roundAPI);
router.use("/users", userAPI);
router.use("/demo", demoAPI);

export default router;
