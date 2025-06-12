const BASE_URL = "http://localhost:3001/api";

/**
 * A helper function to process the server's response.
 * @param {Response} response - The fetch response object.
 * @returns {Promise<any>} The JSON data from the response.
 * @throws {Error} If the response is not ok.
 */
const handleResponse = async (response) => {
  if (!response.ok) {
    const err = await response.json();
    throw new Error(err.message || `HTTP error! status: ${response.status}`);
  }
  // Check if the response has content before trying to parse it as JSON
  const contentType = response.headers.get("content-type");
  if (contentType && contentType.indexOf("application/json") !== -1) {
    return response.json();
  }
  // Return an empty object for responses with no content (e.g., 204 No Content)
  return {};
};

// --- Authentication --- //

export const login = async (username, password) => {
  try {
    const response = await fetch(`${BASE_URL}/users/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
};

export const logout = async () => {
  try {
    const response = await fetch(`${BASE_URL}/users/logout`, {
      method: "POST",
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Logout failed:", error);
    throw error;
  }
};

export const checkSession = async () => {
  try {
    const response = await fetch(`${BASE_URL}/users/me`, {
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    // A 401 error is expected if not logged in, so we don't re-throw it
    if (error.message.includes("401")) {
      return null;
    }
    console.error("Session check failed:", error);
    throw error;
  }
};

// --- Demo Game --- //

export const startDemo = async () => {
  try {
    const response = await fetch(`${BASE_URL}/demo/start`, {
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to start demo:", error);
    throw error;
  }
};

export const drawDemoCard = async (excludeIds) => {
  try {
    const params = new URLSearchParams({ exclude: excludeIds.join(",") });
    const response = await fetch(`${BASE_URL}/demo/draw?${params}`, {
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to draw demo card:", error);
    throw error;
  }
};

export const verifyDemo = async (body) => {
  try {
    const response = await fetch(`${BASE_URL}/demo/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      credentials: "include",
    });
    return await handleResponse(response);
  } catch (error) {
    console.error("Failed to verify demo guess:", error);
    throw error;
  }
};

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
