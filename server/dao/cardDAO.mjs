import dbPromise from "../db/database.mjs";
import { Card } from "../models/models.mjs";

/**
 * Retrieves a single card by its ID.
 * @param {number} cardId - The ID of the card to retrieve.
 * @returns {Promise<Card|undefined>} A promise that resolves to a Card object or undefined if not found.
 */
export async function getCardById(cardId) {
  const db = await dbPromise;
  const sql = "SELECT * FROM card WHERE id = ?";
  const row = await db.get(sql, [cardId]);
  return row ? new Card(row.id, row.text, row.category) : undefined;
}

/**
 * Retrieves all cards from the database.
 * @returns {Promise<Card[]>} A promise that resolves to an array of Card objects.
 */
export async function getAllCards() {
  const db = await dbPromise;
  const sql = "SELECT * FROM card";
  const rows = await db.all(sql);
  return rows.map((row) => new Card(row.id, row.text, row.category));
}
