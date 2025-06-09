import db from "../db/database.mjs";
import { Game } from "../models/GameModel.mjs";

export function createGame(userId) {
  return new Promise((resolve, reject) => {
    const sql =
      "INSERT INTO game (userId, startTime, status) VALUES (?, datetime('now'), 'ongoing')";
    db.run(sql, [userId], function (err) {
      if (err) reject(err);
      else resolve(this.lastID); // return newly created gameId
    });
  });
}

export function endGame(gameId, result, totalCards) {
  return new Promise((resolve, reject) => {
    const sql = `UPDATE game 
                 SET status = 'finished', result = ?, totalCards = ?, endTime = datetime('now') 
                 WHERE id = ?`;
    db.run(sql, [result, totalCards, gameId], function (err) {
      if (err) reject(err);
      else resolve();
    });
  });
}

export function getGameById(gameId) {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM game WHERE id = ?";
    db.get(sql, [gameId], (err, row) => {
      if (err) reject(err);
      else
        resolve(
          row
            ? new Game(
                row.id,
                row.userId,
                row.status,
                row.result,
                row.totalCards,
                row.startTime,
                row.endTime
              )
            : undefined
        );
    });
  });
}

export function getGamesByUser(userId) {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM game WHERE userId = ?";
    db.all(sql, [userId], (err, rows) => {
      if (err) reject(err);
      else
        resolve(
          rows.map(
            (row) =>
              new Game(
                row.id,
                row.userId,
                row.status,
                row.result,
                row.totalCards,
                row.startTime,
                row.endTime
              )
          )
        );
    });
  });
}

// 🔥 JOIN: Games with Round Details
export function getGamesWithRoundsByUser(userId) {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT g.id as gameId, g.result, g.totalCards, g.startTime, g.endTime,
             r.id as roundId, r.roundNumber, r.status, r.guessedPosition,
             c.id as cardId, c.text as cardText, c.category
      FROM game g
      JOIN round r ON g.id = r.gameId
      JOIN card c ON r.cardId = c.id
      WHERE g.userId = ?
      ORDER BY g.startTime DESC, r.roundNumber ASC
    `;
    db.all(sql, [userId], (err, rows) => {
      if (err) reject(err);
      else {
        const result = {};
        for (const row of rows) {
          if (!result[row.gameId]) {
            result[row.gameId] = {
              gameId: row.gameId,
              result: row.result,
              totalCards: row.totalCards,
              startTime: row.startTime,
              endTime: row.endTime,
              rounds: [],
            };
          }
          result[row.gameId].rounds.push({
            roundId: row.roundId,
            roundNumber: row.roundNumber,
            status: row.status,
            guessedPosition: row.guessedPosition,
            card: {
              id: row.cardId,
              text: row.cardText,
              category: row.category,
            },
          });
        }
        resolve(Object.values(result));
      }
    });
  });
}
