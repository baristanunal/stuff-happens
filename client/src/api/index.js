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
    // If we get a 401 on the login route, we know it's a credential error.
    // Throw a specific, user-friendly error message.
    if (response.status === 401 && url === "/users/login") {
      throw new Error("Wrong username/password combination.");
    }

    // For other errors, try to parse the error message from the server body.
    try {
      const errorData = await response.json();
      throw new Error(
        errorData.error || `HTTP error! Status: ${response.status}`
      );
    } catch (e) {
      // If parsing the error fails, throw the generic status error.
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
  }

  // If the response is OK, but there's no content, return null.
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

// --- Full Game --- //

export const createNewGame = async () => {
  try {
    const response = await fetch(`${BASE_URL}/games`, {
      method: "POST",
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to create new game:", error);
    throw error;
  }
};

export const getGameHistory = async () => {
  try {
    const response = await fetch(`${BASE_URL}/games/with-rounds`, {
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to get game history:", error);
    throw error;
  }
};

export const endGame = async (gameId, result, totalCards) => {
  try {
    const response = await fetch(`${BASE_URL}/games/${gameId}/end`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ result, totalCards }),
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to end game:", error);
    throw error;
  }
};

export const createInitialRounds = async (gameId, cardIds) => {
  try {
    const response = await fetch(`${BASE_URL}/rounds/initial`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId, cardIds }),
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to create initial rounds:", error);
    throw error;
  }
};

export const drawNewCardForGame = async (gameId) => {
  try {
    const response = await fetch(`${BASE_URL}/rounds/draw/${gameId}`, {
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to draw new card for game:", error);
    throw error;
  }
};

export const createRound = async (gameId, cardId, roundNumber) => {
  try {
    const response = await fetch(`${BASE_URL}/rounds`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ gameId, cardId, roundNumber }),
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to create new round:", error);
    throw error;
  }
};

export const updateRound = async (
  roundId,
  guessedCorrectly,
  guessedPosition
) => {
  try {
    const response = await fetch(`${BASE_URL}/rounds/${roundId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ guessedCorrectly, guessedPosition }),
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to update round:", error);
    throw error;
  }
};
