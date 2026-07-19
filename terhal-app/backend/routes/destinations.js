import { Router } from "express";
import { db } from "../db/database.js";

const router = Router();

/**
 * GET /api/destinations
 * Optional query params: climate, vibe, budget, search
 * All filters are combined with AND. `search` matches name, country, or description.
 *
 * Example: /api/destinations?budget=Budget-Friendly&climate=Tropical%20%26%20Humid
 */
router.get("/", (req, res) => {
  const { climate, vibe, budget, search } = req.query;

  const clauses = [];
  const params = {};

  if (climate) {
    clauses.push("climate = @climate");
    params.climate = climate;
  }
  if (vibe) {
    clauses.push("vibe = @vibe");
    params.vibe = vibe;
  }
  if (budget) {
    clauses.push("budget = @budget");
    params.budget = budget;
  }
  if (search) {
    clauses.push("(name LIKE @search OR country LIKE @search OR description LIKE @search)");
    params.search = `%${search}%`;
  }

  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db.prepare(`SELECT * FROM destinations ${where} ORDER BY name ASC`).all(params);

  res.json({ count: rows.length, destinations: rows });
});

/**
 * GET /api/destinations/filters
 * Returns the distinct values available for each filter, so the frontend
 * can build filter chips without hardcoding them.
 */
router.get("/filters", (req, res) => {
  const pluck = (col) =>
    db.prepare(`SELECT DISTINCT ${col} AS value FROM destinations ORDER BY ${col} ASC`).all().map((r) => r.value);

  res.json({
    climates: pluck("climate"),
    vibes: pluck("vibe"),
    budgets: pluck("budget")
  });
});

/**
 * GET /api/destinations/:id
 */
router.get("/:id", (req, res) => {
  const row = db.prepare("SELECT * FROM destinations WHERE id = ?").get(req.params.id);

  if (!row) {
    return res.status(404).json({ error: "Destination not found" });
  }

  res.json(row);
});

export default router;
