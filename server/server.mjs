import express from "express";
import morgan from "morgan";
import cors from "cors";
import session from "express-session";
import passport from "./middleware/passport.mjs";
import "./db/setup.mjs";

import apiRoutes from "./api/index.mjs"; // Central router entry
import { errorHandler } from "./middleware/errorHandler.mjs";

const app = express();
const port = 3001;

// Static files (e.g., card images)
app.use("/images", express.static("images"));

// Middleware
app.use(express.json());
app.use(morgan("dev"));

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(
  session({
    secret: "secret",
    resave: false,
    saveUninitialized: false,
  })
);
app.use(passport.initialize());
app.use(passport.session());

// Mount all APIs under /api/*
app.use("/api", apiRoutes);

// Central error handler
app.use(errorHandler);

// Serve static files for images
app.use(express.static("images"));

app.use("/api", apiRoutes);

// Start server
app.listen(port, () => {
  console.log(`Stuff Happens server running at http://localhost:${port}`);
});
