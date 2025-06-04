import dbPromise from "./database.mjs";
import bcrypt from "bcrypt";

const users = [
  { username: "alice", password: "test123", hasGames: true },
  { username: "bob", password: "test123", hasGames: false },
];

const cardData = Array.from({ length: 50 }, (_, i) => ({
  title: `Horrible Situation #${i + 1}`,
  image: `image${i + 1}.jpg`,
  index: i * 2 + 1, // Unique and spaced by at least 0.5
}));

const runSetup = async () => {
  const db = await dbPromise;

  await db.exec(`
    DROP TABLE IF EXISTS users;
    DROP TABLE IF EXISTS cards;
    DROP TABLE IF EXISTS games;
    DROP TABLE IF EXISTS rounds;

    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      hash TEXT NOT NULL,
      salt TEXT NOT NULL
    );

    CREATE TABLE cards (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      image TEXT NOT NULL,
      index REAL NOT NULL UNIQUE
    );

    CREATE TABLE games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER,
      startedAt TEXT DEFAULT CURRENT_TIMESTAMP,
      result TEXT CHECK(result IN ('win', 'lose')) NOT NULL,
      FOREIGN KEY(userId) REFERENCES users(id)
    );

    CREATE TABLE rounds (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gameId INTEGER NOT NULL,
      cardId INTEGER NOT NULL,
      roundNumber INTEGER NOT NULL,
      status TEXT CHECK(status IN ('given', 'won', 'lost')) NOT NULL,
      positionGuessed INTEGER,
      FOREIGN KEY(gameId) REFERENCES games(id),
      FOREIGN KEY(cardId) REFERENCES cards(id)
    );
  `);

  for (const card of cardData) {
    await db.run(`INSERT INTO cards (title, image, index) VALUES (?, ?, ?)`, [
      card.title,
      card.image,
      card.index,
    ]);
  }

  for (const user of users) {
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(user.password, salt);
    const result = await db.run(
      `INSERT INTO users (username, hash, salt) VALUES (?, ?, ?)`,
      [user.username, hash, salt]
    );

    const userId = result.lastID;

    if (user.hasGames) {
      const game = await db.run(
        `INSERT INTO games (userId, result) VALUES (?, ?)`,
        [userId, "win"]
      );
      const gameId = game.lastID;

      // Add 3 initial "given" cards
      for (let i = 0; i < 3; i++) {
        await db.run(
          `INSERT INTO rounds (gameId, cardId, roundNumber, status) VALUES (?, ?, ?, ?)`,
          [gameId, i + 1, 0, "given"]
        );
      }

      // Add 3 "won" cards
      for (let i = 3; i < 6; i++) {
        await db.run(
          `INSERT INTO rounds (gameId, cardId, roundNumber, status, positionGuessed) VALUES (?, ?, ?, ?, ?)`,
          [gameId, i + 1, i - 2, "won", i] // roundNumber starts from 1
        );
      }
    }
  }

  console.log("DB initialized.");
};

runSetup();
