import db from "../db.mjs";
import { Game } from "../models/GameModel.mjs";

export const createGame = (userId, startedAt, won) => {
  return new Promise((resolve, reject) => {
    const sql = "INSERT INTO game(userId, startedAt, won) VALUES (?, ?, ?)";
    db.run(sql, [userId, startedAt, won], function (err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
};

export const getGamesOfUser = (userId) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM game WHERE userId = ? ORDER BY startedAt DESC";
    db.all(sql, [userId], (err, rows) => {
      if (err) reject(err);
      else
        resolve(rows.map((g) => new Game(g.id, g.userId, g.startedAt, g.won)));
    });
  });
};

export const getGameById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM game WHERE id = ?";
    db.get(sql, [id], (err, row) => {
      if (err) reject(err);
      else if (!row) resolve(undefined);
      else resolve(new Game(row.id, row.userId, row.startedAt, row.won));
    });
  });
};
