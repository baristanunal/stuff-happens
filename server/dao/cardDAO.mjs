import db from "../db/database.mjs";
import { Card } from "../models/CardModel.mjs";

export function getCardById(cardId) {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM card WHERE id = ?";
    db.get(sql, [cardId], (err, row) => {
      if (err) reject(err);
      else resolve(row ? new Card(row.id, row.text, row.category) : undefined);
    });
  });
}

export function getAllCards() {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM card";
    db.all(sql, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows.map((row) => new Card(row.id, row.text, row.category)));
    });
  });
}
