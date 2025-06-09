import express from "express";
import morgan from "morgan";
import cors from "cors";
import session from "express-session";
import passport from "passport";
import LocalStrategy from "passport-local";

import "./db/setup.mjs"; // Automatically run setup at server start

import gatewayRoutes from "./api/gatewayAPI.mjs";
import sensorRoutes from "./api/sensorAPI.mjs";
import measurementRoutes from "./api/measurementAPI.mjs";
import userRoutes from "./api/userAPI.mjs";
import { errorHandler } from "./middleware/errorHandler.mjs"; // 🆕 Import error middleware

import { getUser } from "./dao/userDAO.mjs";

const app = express();
const port = 3001;

// Images
app.use("/images", express.static("images"));

// Middleware
app.use(express.json());
app.use(morgan("dev"));

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
};
app.use(cors(corsOptions));

// Session & Passport
app.use(
  session({
    secret: "secret",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.initialize());
app.use(passport.session());

passport.use(
  new LocalStrategy({ usernameField: "email" }, async function verify(
    email,
    password,
    cb
  ) {
    const user = await getUser(email, password);
    if (!user) return cb(null, false, "Incorrect email or password.");
    return cb(null, user);
  })
);

passport.serializeUser((user, cb) => cb(null, user));
passport.deserializeUser((user, cb) => cb(null, user));

// Register route handlers
app.use("/api/gateways", gatewayRoutes);
app.use("/api/sensors", sensorRoutes);
app.use("/api/measurements", measurementRoutes);
app.use("/api/users", userRoutes);

// Add error-handling middleware last
app.use(errorHandler); // 🔥 Handles all errors centrally

// Start server
app.listen(port, () => {
  console.log(`Stuff Happens server running at http://localhost:${port}`);
});
