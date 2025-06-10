import dbPromise from "../db/database.mjs";
import { Round } from "../models/models.mjs";

/**
 * Creates the initial set of rounds for a new game with the starting cards.
 * @param {number} gameId - The ID of the game.
 * @param {number[]} cardIds - An array of card IDs for the initial hand.
 * @returns {Promise<number[]>} A promise that resolves to an array of the new round IDs.
 */
export async function createInitialRounds(gameId, cardIds) {
  const db = await dbPromise;
  const sql = `INSERT INTO round (gameId, cardId, roundNumber, status) VALUES (?, ?, 0, 'given')`;
  const promises = cardIds.map((cardId) => db.run(sql, [gameId, cardId]));
  const results = await Promise.all(promises);
  return results.map((res) => res.lastID);
}

/**
 * Draws a new random card that has not yet been used in the current game.
 * @param {number} gameId - The ID of the current game.
 * @returns {Promise<Object|undefined>} A promise that resolves to the card's data row or undefined.
 */
export async function drawNewCard(gameId) {
  const db = await dbPromise;
  const sql = `
    SELECT * FROM card
    WHERE id NOT IN (
      SELECT cardId FROM round WHERE gameId = ?
    )
    ORDER BY RANDOM()
    LIMIT 1
  `;
  return db.get(sql, [gameId]);
}

/**
 * Creates a new round in the database.
 * @param {number} gameId - The ID of the game.
 * @param {number} cardId - The ID of the card for this round.
 * @param {number} roundNumber - The number of the current round.
 * @returns {Promise<number>} A promise that resolves to the new round's ID.
 */
export async function createRound(gameId, cardId, roundNumber) {
  const db = await dbPromise;
  const sql = `INSERT INTO round (gameId, cardId, roundNumber, status) VALUES (?, ?, ?, 'given')`;
  const result = await db.run(sql, [gameId, cardId, roundNumber]);
  return result.lastID;
}

/**
 * Updates a round's outcome based on the player's guess.
 * @param {number} roundId - The ID of the round to update.
 * @param {boolean} guessedCorrectly - Whether the player's guess was correct.
 * @param {number} guessedPosition - The position the player guessed.
 * @returns {Promise<void>}
 */
export async function updateRoundOutcome(
  roundId,
  guessedCorrectly,
  guessedPosition
) {
  const db = await dbPromise;
  const status = guessedCorrectly ? "won" : "lost";
  const sql = `UPDATE round SET status = ?, guessedPosition = ? WHERE id = ?`;
  await db.run(sql, [status, guessedPosition, roundId]);
}

/**
 * Retrieves all rounds for a specific game.
 * @param {number} gameId - The ID of the game.
 * @returns {Promise<Round[]>} A promise that resolves to an array of Round objects.
 */
export async function getRoundsByGame(gameId) {
  const db = await dbPromise;
  const sql = `SELECT * FROM round WHERE gameId = ? ORDER BY roundNumber ASC`;
  const rows = await db.all(sql, [gameId]);
  return rows.map(
    (r) =>
      new Round(
        r.id,
        r.gameId,
        r.cardId,
        r.roundNumber,
        r.status,
        r.guessedPosition
      )
  );
}

/**
 * Gets all card IDs that have been used in a game.
 * @param {number} gameId - The ID of the game.
 * @returns {Promise<number[]>} A promise that resolves to an array of card IDs.
 */
export async function getPlayedCardIdsForGame(gameId) {
  const db = await dbPromise;
  const sql = `SELECT cardId FROM round WHERE gameId = ?`;
  const rows = await db.all(sql, [gameId]);
  return rows.map((r) => r.cardId);
}

/**
 * Counts the number of failed (lost) rounds in a game.
 * @param {number} gameId - The ID of the game.
 * @returns {Promise<number>} A promise that resolves to the count of lost rounds.
 */
export async function getFailedAttemptsCount(gameId) {
  const db = await dbPromise;
  const sql = `SELECT COUNT(*) AS failed FROM round WHERE gameId = ? AND status = 'lost'`;
  const row = await db.get(sql, [gameId]);
  return row.failed;
}

/**
 * Calculates the next round number for a game.
 * @param {number} gameId - The ID of the game.
 * @returns {Promise<number>} A promise that resolves to the number for the next round.
 */
export async function getNextRoundNumber(gameId) {
  const db = await dbPromise;
  const sql = `SELECT COUNT(*) AS count FROM round WHERE gameId = ? AND roundNumber > 0`;
  const row = await db.get(sql, [gameId]);
  return row.count + 1;
}
