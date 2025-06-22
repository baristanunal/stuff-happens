// File: client/src/api/index.js

const BASE_URL = "http://localhost:3001/api";

/**
 * A helper function to make fetch requests and handle responses.
 * It automatically includes credentials and handles JSON parsing and errors.
 *
 * @param {string} url - The URL to fetch, relative to the base API URL.
 * @param {object} options - The options for the fetch request (e.g., method, headers, body).
 * @returns {Promise<any>} - A promise that resolves with the JSON response.
 * @throws {Error} - Throws an error for non-2xx responses.
 */
async function fetchAPI(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  const credentials = "include"; // Include cookies in all requests

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
    credentials,
  });

  if (!response.ok) {
    // The special case for /users/me is no longer needed.
    if (response.status === 401 && url === "/users/login") {
      throw new Error("Wrong username/password combination.");
    }
    try {
      const errorData = await response.json();
      throw new Error(
        errorData.error || `HTTP error! Status: ${response.status}`
      );
    } catch (e) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

// --- User Authentication ---

export const login = (username, password) =>
  fetchAPI("/users/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });

export const logout = () => fetchAPI("/users/logout", { method: "POST" });

export const checkSession = () => fetchAPI("/users/me");

// --- Demo Game ---

export const startDemo = () => fetchAPI("/demo/start");

export const drawDemoCard = (excludeIds) =>
  fetchAPI(`/demo/draw?exclude=${excludeIds.join(",")}`);

export const verifyDemo = (payload) =>
  fetchAPI("/demo/verify", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// --- Full Game ---

export const createNewGame = () => fetchAPI("/games", { method: "POST" });

export const getGameHistory = () => fetchAPI("/games/with-rounds");

export const endGame = (gameId, result, totalCards) =>
  fetchAPI(`/games/${gameId}/end`, {
    method: "POST",
    body: JSON.stringify({ result, totalCards }),
  });

export const getCardById = (cardId) => fetchAPI(`/cards/${cardId}`);

export const createInitialRounds = (gameId, cardIds) =>
  fetchAPI("/rounds/initial", {
    method: "POST",
    body: JSON.stringify({ gameId, cardIds }),
  });

export const drawNewCardForGame = (gameId) =>
  fetchAPI(`/rounds/draw/${gameId}`);

export const createRound = (gameId, cardId, roundNumber) =>
  fetchAPI("/rounds", {
    method: "POST",
    body: JSON.stringify({ gameId, cardId, roundNumber }),
  });

export const updateRound = (roundId, guessedCorrectly, guessedPosition) =>
  fetchAPI(`/rounds/${roundId}`, {
    method: "PATCH",
    body: JSON.stringify({ guessedCorrectly, guessedPosition }),
  });

export const getNextRoundNumber = (gameId) =>
  fetchAPI(`/rounds/next-number/${gameId}`);

export const getFailedAttemptsCount = (gameId) =>
  fetchAPI(`/rounds/failures/${gameId}`);

export const getLaneCards = (gameId) =>
  fetchAPI(`/rounds/lane-cards/${gameId}`);
