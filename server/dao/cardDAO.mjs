import db from "../db.mjs";
import { Card } from "../models/CardModel.mjs";

export const listAllCards = () => {
  return new Promise((resolve, reject) => {
    const sql = 'SELECT * FROM card ORDER BY "index" ASC';
    db.all(sql, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows.map((c) => new Card(c.id, c.name, c.image, c.index)));
    });
  });
};

export const getCardById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM card WHERE id = ?";
    db.get(sql, [id], (err, row) => {
      if (err) reject(err);
      else if (row === undefined) resolve(undefined);
      else resolve(new Card(row.id, row.name, row.image, row.index));
    });
  });
};
