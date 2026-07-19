import "dotenv/config";
import express from "express";
import cors from "cors";
import destinationsRouter from "./routes/destinations.js";
import chatRouter from "./routes/chat.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import "./db/database.js"; // side-effect import: creates + seeds the DB on boot

const app = express();
const PORT = process.env.PORT || 4000;
const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173").split(",");

app.use(cors({ origin: allowedOrigins }));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "terhal-backend" });
});

app.use("/api/destinations", destinationsRouter);
app.use("/api/chat", chatRouter);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Terhal API running on http://localhost:${PORT}`);
});
