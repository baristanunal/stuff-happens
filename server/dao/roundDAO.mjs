import db from "../db.mjs";
import { Round } from "../models/RoundModel.mjs";

export const createRound = (
  gameId,
  roundNumber,
  cardId,
  result,
  guessedIndex
) => {
  return new Promise((resolve, reject) => {
    const sql =
      "INSERT INTO round(gameId, roundNumber, cardId, result, guessedIndex) VALUES (?, ?, ?, ?, ?)";
    db.run(
      sql,
      [gameId, roundNumber, cardId, result, guessedIndex],
      function (err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

export const getRoundsOfGame = (gameId) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM round WHERE gameId = ? ORDER BY roundNumber ASC";
    db.all(sql, [gameId], (err, rows) => {
      if (err) reject(err);
      else
        resolve(
          rows.map(
            (r) =>
              new Round(
                r.id,
                r.gameId,
                r.roundNumber,
                r.cardId,
                r.result,
                r.guessedIndex
              )
          )
        );
    });
  });
};
