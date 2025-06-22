// client/src/api/index.js

const BASE_URL = "http://localhost:3001/api";

async function fetchAPI(url, options = {}) {
  const headers = { "Content-Type": "application/json", ...options.headers };
  const credentials = "include";

  const response = await fetch(`${BASE_URL}${url}`, {
    ...options,
    headers,
    credentials,
  });

  if (!response.ok) {
    if (response.status === 401 && url === "/users/me") {
      return null;
    }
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
export const abortGame = (gameId) =>
  fetchAPI(`/games/${gameId}/abort`, { method: "POST" });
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

export const drawNewCardForGame = (gameId, excludeIds = []) => {
  let url = `/rounds/draw/${gameId}`;
  if (excludeIds.length > 0) {
    url += `?exclude=${excludeIds.join(",")}`;
  }
  return fetchAPI(url);
};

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

export const submitGuess = (gameId, cardId, guessedPosition, roundNumber) =>
  fetchAPI("/rounds/submit-guess", {
    method: "POST",
    body: JSON.stringify({ gameId, cardId, guessedPosition, roundNumber }),
  });

export const getNextRoundNumber = (gameId) =>
  fetchAPI(`/rounds/next-number/${gameId}`);
export const getFailedAttemptsCount = (gameId) =>
  fetchAPI(`/rounds/failures/${gameId}`);
export const getLaneCards = (gameId) =>
  fetchAPI(`/rounds/lane-cards/${gameId}`);
