// server/dao/cardDAO.mjs

import dbPromise from "../db/database.mjs";
import { Card } from "../models/models.mjs";

/**
 * Retrieves a single card by its ID.
 */
export async function getCardById(cardId) {
  const db = await dbPromise;
  const sql = "SELECT * FROM cards WHERE id = ?";
  const row = await db.get(sql, [cardId]);
  // FIX: Use row.title, row.image, and row.cardIndex to match the DB schema and Card model.
  return row
    ? new Card(row.id, row.title, row.image, row.cardIndex)
    : undefined;
}

/**
 * Retrieves all cards from the database.
 */
export async function getAllCards() {
  const db = await dbPromise;
  const sql = "SELECT * FROM cards";
  const rows = await db.all(sql);
  // FIX: Use row.title, row.image, and row.cardIndex to match the DB schema and Card model.
  return rows.map(
    (row) => new Card(row.id, row.title, row.image, row.cardIndex)
  );
}
