import express from "express";

import { errorHandler, notFoundHandler } from "./error.middleware.ts";
import { logger } from "./logger.middleware.ts";
import recipeRoutes from "./recipes/routes.ts";
import { getPostgresPool } from "./pool.postgres";


const pool = getPostgresPool();
const res = await pool.query("SELECT NOW()");   // simpelste mögliche Query
console.log("DB sagt:", res.rows[0]);           // { now: 2026-11-... }

const app = express();

app.use(express.json());              // JSON im Request-Body lesen
app.use(logger);

app.get("/", (req, res) => {
  res.send("Willkommen bei der Rezepte-API 👋");
});
app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/recipes", recipeRoutes);    // alle Rezept-Routen hängen unter /recipes

app.use(notFoundHandler);
app.use(errorHandler);

export default app;                   // die fertige App exportieren (NICHT starten)