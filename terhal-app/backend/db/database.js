import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";
import { destinations } from "./seedData.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, "terhal.sqlite");

export const db = new Database(DB_PATH);
db.pragma("journal_mode = WAL");

// ---- Schema ---------------------------------------------------------------
// One table is enough for this prototype. In production this would live in
// Postgres with proper migrations (see README for the swap-over notes).
db.exec(`
  CREATE TABLE IF NOT EXISTS destinations (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    name          TEXT NOT NULL,
    country       TEXT NOT NULL,
    iata_code     TEXT NOT NULL,
    climate       TEXT NOT NULL,
    vibe          TEXT NOT NULL,
    budget        TEXT NOT NULL CHECK (budget IN ('Budget-Friendly', 'Mid-Range', 'Luxury')),
    best_season   TEXT,
    description   TEXT NOT NULL,
    image_url     TEXT,
    latitude      REAL,
    longitude     REAL,
    created_at    DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// ---- Seed on first run ------------------------------------------------------
const { count } = db.prepare("SELECT COUNT(*) AS count FROM destinations").get();

if (count === 0) {
  const insert = db.prepare(`
    INSERT INTO destinations
      (name, country, iata_code, climate, vibe, budget, best_season, description, image_url, latitude, longitude)
    VALUES
      (@name, @country, @iata_code, @climate, @vibe, @budget, @best_season, @description, @image_url, @latitude, @longitude)
  `);

  const insertMany = db.transaction((rows) => {
    for (const row of rows) insert.run(row);
  });

  insertMany(destinations);
  console.log(`[db] Seeded ${destinations.length} destinations into ${DB_PATH}`);
}

export default db;
