// src/api/api.js

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/api";

/**
 * A helper function to perform fetch requests and handle JSON responses and errors.
 * @param {string} url - The URL to fetch.
 * @param {object} options - The options for the fetch request.
 * @returns {Promise<any>} - The JSON response from the server.
 * @throws {Error} - Throws an error if the network response is not ok.
 */
async function fetchJson(url, options = {}) {
  const defaultHeaders = {
    "Content-Type": "application/json",
  };

  const requestOptions = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
    credentials: "include", // Essential for session management
  };

  const response = await fetch(url, requestOptions);

  if (!response.ok) {
    let errorMessage;
    try {
      // Attempt to parse a JSON error response from the server
      const errorBody = await response.json();
      errorMessage =
        errorBody.message || errorBody.error || "An unknown error occurred.";
    } catch (parseError) {
      // Fallback if the response body isn't JSON
      errorMessage = `${response.status} ${response.statusText}`;
    }
    throw new Error(errorMessage);
  }

  // Handle responses that might not have a body (e.g., 204 No Content)
  if (
    response.status === 204 ||
    response.headers.get("content-length") === "0"
  ) {
    return null;
  }

  return response.json();
}

// --- User APIs ---

export const login = (credentials) =>
  fetchJson(`${BASE_URL}/users/login`, {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const logout = () =>
  fetchJson(`${BASE_URL}/users/logout`, {
    method: "POST",
  });

export const getUser = () => fetchJson(`${BASE_URL}/users/me`);

// --- Game APIs ---

export const createGame = () =>
  fetchJson(`${BASE_URL}/games`, {
    method: "POST",
  });

export const endGame = (gameId, result, totalCards) =>
  fetchJson(`${BASE_URL}/games/${gameId}/end`, {
    method: "POST",
    body: JSON.stringify({ result, totalCards }),
  });

export const getGameHistory = () => fetchJson(`${BASE_URL}/games/with-rounds`);

// --- Round APIs ---

export const createInitialRounds = (gameId, cardIds) =>
  fetchJson(`${BASE_URL}/rounds/initial`, {
    method: "POST",
    body: JSON.stringify({ gameId, cardIds }),
  });

export const drawCard = (gameId) =>
  fetchJson(`${BASE_URL}/rounds/draw/${gameId}`);

export const submitGuess = (roundId, guessedCorrectly, guessedPosition) =>
  fetchJson(`${BASE_URL}/rounds/${roundId}`, {
    method: "PATCH",
    body: JSON.stringify({ guessedCorrectly, guessedPosition }),
  });

export const getFailedAttempts = (gameId) =>
  fetchJson(`${BASE_URL}/rounds/failures/${gameId}`);

export const getNextRoundNumber = (gameId) =>
  fetchJson(`${BASE_URL}/rounds/next-number/${gameId}`);

// --- Demo APIs ---

export const startDemo = () => fetchJson(`${BASE_URL}/demo/start`);

export const drawDemoCard = (excludeIds) =>
  fetchJson(`${BASE_URL}/demo/draw?exclude=${excludeIds.join(",")}`);

export const verifyDemoGuess = (initialCards, drawnCardId, guessedPosition) =>
  fetchJson(`${BASE_URL}/demo/verify`, {
    method: "POST",
    body: JSON.stringify({ initialCards, drawnCardId, guessedPosition }),
  });
