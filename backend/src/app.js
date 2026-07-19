import express from "express";
import cors from "cors";
import tripRoutes from "./routes/tripRoutes.js";
import locationRoutes from "./routes/locationRoutes.js";
import imageRoutes from "./routes/imageRoutes.js";
import { notFound } from "./middleware/notFound.js";
import { errorHandler } from "./middleware/errorHandler.js";

// app.js builds and configures the Express app but does NOT start it
// listening (that's server.js's job). Splitting these two lets tests
// import `app` directly without opening a real network port.
const app = express();

// In local dev, ALLOWED_ORIGINS is unset, so this allows any origin —
// exactly the old behavior, since the Vite dev server's port can vary.
// In production (e.g. Render), set ALLOWED_ORIGINS to your deployed
// frontend's URL(s), comma-separated, so the API isn't callable from
// arbitrary websites once the origin is known.
const allowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",").map((origin) => origin.trim())
  : true; // true = reflect any request origin (cors package's "allow all")

app.use(cors({ origin: allowedOrigins }));
app.use(express.json()); // parses incoming JSON request bodies into req.body

// Simple endpoint to confirm the server is alive — useful when
// diagnosing "is it the frontend or backend that's broken?"
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/trip", tripRoutes);
app.use("/api/location", locationRoutes);
app.use("/api/image", imageRoutes);

// These must be registered LAST, in this order: unmatched routes
// first, then the catch-all error handler.
app.use(notFound);
app.use(errorHandler);

export default app;
