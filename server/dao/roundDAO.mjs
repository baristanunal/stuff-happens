// server/dao/roundDAO.mjs

import dbPromise from "../db/database.mjs";
import { Round } from "../models/models.mjs";

export async function createInitialRounds(gameId, cardIds) {
  const db = await dbPromise;
  const sql = `INSERT INTO rounds (gameId, cardId, roundNumber, status) VALUES (?, ?, 0, 'given')`;
  const promises = cardIds.map((cardId) => db.run(sql, [gameId, cardId]));
  await Promise.all(promises);
}

export async function drawNewCard(gameId, excludeIds = []) {
  const db = await dbPromise;

  // Create placeholders for the IDs to exclude, e.g., (?, ?, ?)
  const placeholders = excludeIds.map(() => "?").join(",");

  // The base query excludes cards already in the 'rounds' table for this game
  let sql = `
    SELECT * FROM cards
    WHERE id NOT IN (
      SELECT cardId FROM rounds WHERE gameId = ?
    )
  `;

  const params = [gameId];

  // If there are additional IDs to exclude, add them to the query and params
  if (excludeIds.length > 0) {
    sql += ` AND id NOT IN (${placeholders})`;
    params.push(...excludeIds);
  }

  sql += ` ORDER BY RANDOM() LIMIT 1`;

  return db.get(sql, params);
}

export async function createRound(gameId, cardId, roundNumber) {
  const db = await dbPromise;
  const sql = `INSERT INTO rounds (gameId, cardId, roundNumber, status) VALUES (?, ?, ?, 'given')`;
  const result = await db.run(sql, [gameId, cardId, roundNumber]);
  return result.lastID;
}

export async function updateRoundOutcome(
  roundId,
  guessedCorrectly,
  guessedPosition
) {
  const db = await dbPromise;
  const status = guessedCorrectly ? "won" : "lost";
  const sql = `UPDATE rounds SET status = ?, positionGuessed = ? WHERE id = ?`;
  await db.run(sql, [status, guessedPosition, roundId]);
}

export async function getRoundsByGame(gameId) {
  const db = await dbPromise;
  const sql = `SELECT * FROM rounds WHERE gameId = ? ORDER BY roundNumber ASC`;
  const rows = await db.all(sql, [gameId]);

  return rows.map(
    (r) =>
      new Round(
        r.id,
        r.gameId,
        r.roundNumber,
        r.cardId,
        r.status,
        r.positionGuessed
      )
  );
}

export async function getPlayedCardIdsForGame(gameId) {
  const db = await dbPromise;
  const sql = `SELECT cardId FROM rounds WHERE gameId = ?`;
  const rows = await db.all(sql, [gameId]);
  return rows.map((r) => r.cardId);
}

export async function getFailedAttemptsCount(gameId) {
  const db = await dbPromise;
  const sql = `SELECT COUNT(*) AS failed FROM rounds WHERE gameId = ? AND status = 'lost'`;
  const row = await db.get(sql, [gameId]);
  return row.failed;
}

export async function getNextRoundNumber(gameId) {
  const db = await dbPromise;
  const sql = `SELECT COUNT(*) AS count FROM rounds WHERE gameId = ? AND roundNumber > 0`;
  const row = await db.get(sql, [gameId]);
  return row.count + 1;
}

export async function getLaneCardsForGame(gameId) {
  const db = await dbPromise;
  const sql = `
    SELECT c.* FROM cards c
    JOIN rounds r ON c.id = r.cardId
    WHERE r.gameId = ? AND (r.status = 'given' OR r.status = 'won')
  `;
  return db.all(sql, [gameId]);
}
