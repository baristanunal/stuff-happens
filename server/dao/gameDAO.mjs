import dbPromise from "../db/database.mjs";
import { Game } from "../models/models.mjs";

/**
 * Creates a new game for a given user.
 * @param {number} userId - The ID of the user starting the game.
 * @returns {Promise<number>} A promise that resolves to the newly created game's ID.
 */
export async function createGame(userId) {
  const db = await dbPromise;
  const sql =
    "INSERT INTO game (userId, startTime, status) VALUES (?, datetime('now'), 'ongoing')";
  const result = await db.run(sql, [userId]);
  return result.lastID;
}

/**
 * Updates a game's status to 'finished' at the end.
 * @param {number} gameId - The ID of the game to end.
 * @param {string} result - The outcome of the game ('won' or 'lost').
 * @param {number} totalCards - The final number of cards the player has.
 * @returns {Promise<void>}
 */
export async function endGame(gameId, result, totalCards) {
  const db = await dbPromise;
  const sql = `UPDATE game 
               SET status = 'finished', result = ?, totalCards = ?, endTime = datetime('now') 
               WHERE id = ?`;
  await db.run(sql, [result, totalCards, gameId]);
}

/**
 * Retrieves a single game by its ID.
 * @param {number} gameId - The ID of the game to retrieve.
 * @returns {Promise<Game|undefined>} A promise that resolves to a Game object or undefined if not found.
 */
export async function getGameById(gameId) {
  const db = await dbPromise;
  const sql = "SELECT * FROM game WHERE id = ?";
  const row = await db.get(sql, [gameId]);
  return row
    ? new Game(
        row.id,
        row.userId,
        row.status,
        row.result,
        row.totalCards,
        row.startTime,
        row.endTime
      )
    : undefined;
}

/**
 * Retrieves all games played by a specific user.
 * @param {number} userId - The ID of the user.
 * @returns {Promise<Game[]>} A promise that resolves to an array of Game objects.
 */
export async function getGamesByUser(userId) {
  const db = await dbPromise;
  const sql = "SELECT * FROM game WHERE userId = ?";
  const rows = await db.all(sql, [userId]);
  return rows.map(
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
  );
}

/**
 * Retrieves all games for a user, including detailed round and card information for each game.
 * @param {number} userId - The ID of the user.
 * @returns {Promise<Object[]>} A promise that resolves to an array of game objects with nested round details.
 */
export async function getGamesWithRoundsByUser(userId) {
  const db = await dbPromise;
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
  const rows = await db.all(sql, [userId]);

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
  return Object.values(result);
}
