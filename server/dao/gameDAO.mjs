// server/dao/gameDAO.mjs

import dbPromise from "../db/database.mjs";
import { Game } from "../models/models.mjs";

export async function createGame(userId) {
  const db = await dbPromise;
  const sql = "INSERT INTO games (userId, status) VALUES (?, 'ongoing')";
  const result = await db.run(sql, [userId]);
  return result.lastID;
}

export async function endGame(gameId, result, totalCards) {
  const db = await dbPromise;
  const sql = `UPDATE games 
               SET status = 'finished', result = ?, totalCards = ?
               WHERE id = ?`;
  await db.run(sql, [result, totalCards, gameId]);
}

// --- MODIFICATION START ---
export async function abortGame(gameId) {
  const db = await dbPromise;
  const sql = `UPDATE games 
               SET status = 'aborted', result = 'aborted'
               WHERE id = ? AND status = 'ongoing'`;
  await db.run(sql, [gameId]);
}
// --- MODIFICATION END ---

export async function getGameById(gameId) {
  const db = await dbPromise;
  const sql = "SELECT * FROM games WHERE id = ?";
  const row = await db.get(sql, [gameId]);
  return row
    ? new Game(row.id, row.userId, row.startTime, row.result, null)
    : undefined;
}

export async function getGamesByUser(userId) {
  const db = await dbPromise;
  const sql = "SELECT * FROM games WHERE userId = ? ORDER BY startTime DESC";
  const rows = await db.all(sql, [userId]);
  return rows.map(
    (row) => new Game(row.id, row.userId, row.startTime, row.result, null)
  );
}

export async function getGamesWithRoundsByUser(userId) {
  const db = await dbPromise;
  const sql = `
      SELECT g.id as gameId, g.result, g.totalCards, g.startTime,
             r.id as roundId, r.roundNumber, r.status as roundStatus, r.positionGuessed,
             c.id as cardId, c.title as cardTitle, c.image as cardImage, c.cardIndex
      FROM games g
      JOIN rounds r ON g.id = r.gameId
      JOIN cards c ON r.cardId = c.id
      WHERE g.userId = ?
      ORDER BY g.startTime DESC, r.roundNumber ASC
    `;
  const rows = await db.all(sql, [userId]);

  const result = {};
  for (const row of rows) {
    if (!result[row.gameId]) {
      result[row.gameId] = {
        gameId: row.gameId,
        result: row.result,
        totalCards: row.totalCards,
        startTime: row.startTime,
        rounds: [],
      };
    }
    result[row.gameId].rounds.push({
      roundId: row.roundId,
      roundNumber: row.roundNumber,
      status: row.roundStatus,
      guessedPosition: row.positionGuessed,
      card: {
        id: row.cardId,
        title: row.cardTitle,
        image: row.cardImage,
        index: row.cardIndex,
      },
    });
  }
  return Object.values(result);
}
