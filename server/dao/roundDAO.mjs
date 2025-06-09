import db from "../db/database.mjs";
import { Round } from "../models/RoundModel.mjs";

export function createInitialRounds(gameId, cardIds) {
  return Promise.all(
    cardIds.map(
      (cardId) =>
        new Promise((resolve, reject) => {
          const sql = `INSERT INTO round (gameId, cardId, roundNumber, status) VALUES (?, ?, 0, 'given')`;
          db.run(sql, [gameId, cardId], function (err) {
            if (err) reject(err);
            else resolve(this.lastID);
          });
        })
    )
  );
}

export function drawNewCard(gameId) {
  return new Promise((resolve, reject) => {
    const sql = `
      SELECT * FROM card
      WHERE id NOT IN (
        SELECT cardId FROM round WHERE gameId = ?
      )
      ORDER BY RANDOM()
      LIMIT 1
    `;
    db.get(sql, [gameId], (err, row) => {
      if (err) reject(err);
      else resolve(row); // return the card row
    });
  });
}

export function createRound(gameId, cardId, roundNumber) {
  return new Promise((resolve, reject) => {
    const sql = `INSERT INTO round (gameId, cardId, roundNumber, status) VALUES (?, ?, ?, 'given')`;
    db.run(sql, [gameId, cardId, roundNumber], function (err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
}

export function updateRoundOutcome(roundId, guessedCorrectly, guessedPosition) {
  return new Promise((resolve, reject) => {
    const status = guessedCorrectly ? "won" : "lost";
    const sql = `UPDATE round SET status = ?, guessedPosition = ? WHERE id = ?`;
    db.run(sql, [status, guessedPosition, roundId], function (err) {
      if (err) reject(err);
      else resolve();
    });
  });
}

export function getRoundsByGame(gameId) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM round WHERE gameId = ? ORDER BY roundNumber ASC`;
    db.all(sql, [gameId], (err, rows) => {
      if (err) reject(err);
      else
        resolve(
          rows.map(
            (r) =>
              new Round(
                r.id,
                r.gameId,
                r.cardId,
                r.roundNumber,
                r.status,
                r.guessedPosition
              )
          )
        );
    });
  });
}

export function getPlayedCardIdsForGame(gameId) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT cardId FROM round WHERE gameId = ?`;
    db.all(sql, [gameId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows.map((r) => r.cardId));
    });
  });
}

export function getFailedAttemptsCount(gameId) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT COUNT(*) AS failed FROM round WHERE gameId = ? AND status = 'lost'`;
    db.get(sql, [gameId], (err, row) => {
      if (err) reject(err);
      else resolve(row.failed);
    });
  });
}

export function getNextRoundNumber(gameId) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT COUNT(*) AS count FROM round WHERE gameId = ? AND roundNumber > 0`;
    db.get(sql, [gameId], (err, row) => {
      if (err) reject(err);
      else resolve(row.count + 1);
    });
  });
}
