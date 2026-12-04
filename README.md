# Stuff Happens

A single-player card game played in the browser. Each card describes an awkward or unlucky situation and has a hidden "misfortune index". You start with 3 cards in order. Each round you're dealt a new situation and have **30 seconds** to drag it into the right spot in your row. Place 3 cards correctly to win, but you only have **3 lives**. Logged-in players get full games with saved history, and visitors can try a one-round demo.

![Gameplay](screenshots/gameplay-ss.png)

**Tech stack:** React 19 + Vite, React Bootstrap and dnd-kit (drag and drop) on the frontend; Node.js, Express, Passport (session login) and SQLite on the backend.

## Running locally

Requires Node.js 18+.

```bash
# Backend (http://localhost:3001)
cd server
npm install
node index.mjs

# Frontend (http://localhost:5173), in a second terminal
cd client
npm install
npm run dev
```

Log in with `alice` / `test123` (has 3 past games) or `bob` / `test123` (new user), or open the demo without logging in.

---

# Exam #1: "Stuff Happens"

## Student: s338210 UNAL BARIS TAN

This document provides a detailed breakdown of the **"Stuff Happens"** full-stack application, including its frontend routes, backend API, database schema, and React component architecture.

---

## React Client Application Routes

The client-side routing is managed by `react-router-dom` and configured in `client/src/App.jsx`.

### `GET /`

- **Component**: `<ActionsPage />`
- **Purpose**: Main landing page for authenticated users. Presents two choices: "Start a New Game" (`/game`) and "View History" (`/history`). Protected route; unauthenticated users are redirected to `/login`.

### `GET /login`

- **Component**: `<LoginPage />`
- **Purpose**: Login form for credentials. Redirects to `/` upon success.

### `GET /demo`

- **Component**: `<DemoGamePage />`
- **Purpose**: Public demo version of the game (non-persistent). State managed on client-side using session-based APIs.

### `GET /game`

- **Component**: `<GamePage />`
- **Purpose**: Main gameplay screen for authenticated users. Displays lives, timer, lane, and a new card. Handles full game logic. Protected route.

### `GET /history`

- **Component**: `<HistoryPage />`
- **Purpose**: Displays table of user's past games with date, result, and card count. Protected route.

### `GET *` (Catch-all)

- **Component**: `<NotFoundPage />`
- **Purpose**: Renders "Page Not Found" for unmatched URLs.

---

## API Server Endpoints

The API is built using **Node.js** and **Express** and communicates with the frontend via `fetch` requests defined in `client/src/api/index.js`.

---

### User & Session (`/api/users`)

#### `POST /api/users/login`

- **Description**: Authenticates a user with a username and password.
- **Request Body**:
  ```json
  { "username": "...", "password": "..." }
  ```
- **Response (Success)**:
  ```json
  { "id": 1, "username": "..." }
  ```
- **Response (Failure)**:  
  `401 Unauthorized`
  ```json
  { "error": "Wrong username/password combination." }
  ```

#### `POST /api/users/logout`

- **Description**: Logs out the current user and clears the session cookie.
- **Response**:
  ```json
  { "message": "Logged out" }
  ```

#### `GET /api/users/me`

- **Description**: Retrieves session info for the current user.
- **Response**:
  - Authenticated:
    ```json
    { "id": 1, "username": "..." }
    ```
  - Unauthenticated:
    ```json
    null
    ```

---

### Demo Game (`/api/demo`)

#### `GET /api/demo/start`

- **Description**: Starts a new demo game with initial cards.
- **Response**:
  ```json
  { "initialCards": [...], "firstCard": { ... } }
  ```

#### `GET /api/demo/draw?exclude=<id1,id2,...>`

- **Description**: Draws a card excluding previously used ones.
- **Response**:
  ```json
  { "id": ..., "title": "...", "cardIndex": ..., "image": "..." }
  ```

#### `POST /api/demo/verify`

- **Description**: Verifies a new card placement within the lane.
- **Request Body**:
  ```json
  { "laneCards": [...], "newCard": {...}, "position": <number> }
  ```
- **Response**:
  ```json
  { "correct": true | false }
  ```

---

### Full Game (`/api/games`, `/api/rounds`, `/api/cards`)

#### `POST /api/games`

- **Description**: Creates a new game for the authenticated user.
- **Response**: Returns a Game object.

#### `GET /api/games/with-rounds`

- **Description**: Fetches all games with their rounds for the user.
- **Response**: Array of game objects with rounds.

#### `POST /api/games/:gameId/end`

- **Description**: Finalizes a game.
- **Request Body**:
  ```json
  { "result": "won" | "lost" | "aborted", "totalCards": <number> }
  ```
- **Response**:
  ```json
  { "message": "Game ended." }
  ```

#### `POST /api/games/:gameId/abort`

- **Description**: Aborts an ongoing game prematurely.
- **Response**:
  ```json
  { "message": "Game aborted." }
  ```

---

### Card Management

#### `GET /api/cards/:cardId`

- **Description**: Retrieves card details by ID.
- **Response**:
  ```json
  { "id": ..., "title": "...", "cardIndex": ..., "image": "..." }
  ```

---

### Round & Gameplay Management

#### `POST /api/rounds/initial`

- **Description**: Creates the initial three rounds.
- **Request Body**:
  ```json
  { "gameId": <number>, "cardIds": [<id1>, <id2>, <id3>] }
  ```

#### `GET /api/rounds/draw/:gameId?exclude=<id1,id2,...>`

- **Description**: Draws a new card for the game, excluding already drawn card IDs.
- **Response**:
  ```json
  { "id": ..., "title": "...", "cardIndex": ..., "image": "..." }
  ```

#### `POST /api/rounds`

- **Description**: Creates a new round.
- **Request Body**:
  ```json
  { "gameId": <number>, "cardId": <number>, "roundNumber": <number> }
  ```

#### `PATCH /api/rounds/:roundId`

- **Description**: Updates a round after a guess.
- **Request Body**:
  ```json
  { "guessedCorrectly": <boolean>, "guessedPosition": <number> }
  ```

#### `POST /api/rounds/submit-guess`

- **Description**: Submits a guess for a round.
- **Request Body**:
  ```json
  { "gameId": <number>, "cardId": <number>, "guessedPosition": <number>, "roundNumber": <number> }
  ```
- **Response**:
  ```json
  { "correct": true | false }
  ```

#### `GET /api/rounds/next-number/:gameId`

- **Description**: Retrieves the next round number for a game.
- **Response**:
  ```json
  { "nextRoundNumber": <number> }
  ```

#### `GET /api/rounds/failures/:gameId`

- **Description**: Returns the number of failed guesses.
- **Response**:
  ```json
  { "failedAttempts": <number> }
  ```

#### `GET /api/rounds/lane-cards/:gameId`

- **Description**: Fetches the correctly placed cards in the lane.
- **Response**: Sorted array of card objects.

---

## Database Tables

Uses **SQLite** with 4 main tables.

### `users`

Stores user account information for authentication.

| Column   | Type    | Constraints               | Description          |
| -------- | ------- | ------------------------- | -------------------- |
| id       | INTEGER | PRIMARY KEY AUTOINCREMENT | Unique user ID       |
| username | TEXT    | UNIQUE                    | Used for login       |
| hash     | TEXT    | NOT NULL                  | Hashed password      |
| salt     | TEXT    | NOT NULL                  | Salt used in hashing |

---

### `cards`

Contains the static data for each card used in the game.

| Column    | Type    | Constraints               | Description                    |
| --------- | ------- | ------------------------- | ------------------------------ |
| id        | INTEGER | PRIMARY KEY AUTOINCREMENT | Unique card ID                 |
| title     | TEXT    | NOT NULL                  | Title or short description     |
| image     | TEXT    | NOT NULL                  | Image filename                 |
| cardIndex | REAL    | NOT NULL, UNIQUE          | Ranking value used for sorting |

---

### `games`

Stores metadata for each game session initiated by a user.

| Column     | Type    | Constraints                                                   | Description                            |
| ---------- | ------- | ------------------------------------------------------------- | -------------------------------------- |
| id         | INTEGER | PRIMARY KEY AUTOINCREMENT                                     | Unique game ID                         |
| userId     | INTEGER | NOT NULL, FOREIGN KEY → users(id)                             | The user who played                    |
| startTime  | TEXT    | DEFAULT CURRENT_TIMESTAMP                                     | Timestamp when the game started        |
| status     | TEXT    | NOT NULL, CHECK(status IN ('ongoing', 'finished', 'aborted')) | Current game state                     |
| result     | TEXT    | CHECK(result IN ('won', 'lost', 'aborted'))                   | Final result, if finished              |
| totalCards | INTEGER |                                                               | Number of cards placed during gameplay |

---

### `rounds`

Stores each individual card round within a game.

| Column          | Type    | Constraints                                         | Description                                   |
| --------------- | ------- | --------------------------------------------------- | --------------------------------------------- |
| id              | INTEGER | PRIMARY KEY AUTOINCREMENT                           | Unique round ID                               |
| gameId          | INTEGER | NOT NULL, FOREIGN KEY → games(id)                   | Reference to the game                         |
| cardId          | INTEGER | NOT NULL, FOREIGN KEY → cards(id)                   | Reference to the card used                    |
| roundNumber     | INTEGER | NOT NULL                                            | Order of the round within the game            |
| status          | TEXT    | NOT NULL, CHECK(status IN ('given', 'won', 'lost')) | Whether the card was just given, won, or lost |
| positionGuessed | INTEGER |

---

## React Components

### Page Components (`client/src/pages/`)

- **ActionsPage.jsx**: Navigation for logged-in users.
- **DemoGamePage.jsx**: Manages state & logic for demo.
- **GamePage.jsx**: Full game logic, UI, timer, lives.
- **HistoryPage.jsx**: Displays past games.
- **LoginPage.jsx**: Login form with error handling.
- **NotFoundPage.jsx**: Static 404 page.

### Reusable Components (`client/src/components/`)

- **App.jsx**: Root app, routing & AuthProvider setup.
- **AuthContext.jsx**: Provides auth state and methods.
- **Card.jsx**: Renders a draggable card.
- **Layout.jsx**: Layout with `<Navbar />` and `<Outlet />`.
- **Lives.jsx**: Displays lives (hearts).
- **ProtectedRoute.jsx**: Redirects unauthenticated users.
- **ResultModal.jsx**: Displays game result modal.
- **Timer.jsx**: Countdown timer with callbacks.

---

## Screenshots

- **Game History**:
  ![Game History for Alice](screenshots/history-ss.png)
- **Gameplay in Action**:
  ![Gameplay for Alice](screenshots/gameplay-ss.png)

---

## User Credentials (for testing)

- `alice` / `test123` (user with 3 played games)
- `bob` / `test123` (user with no played games)
