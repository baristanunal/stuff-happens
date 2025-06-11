// server/db/setup.mjs

import dbPromise from "./database.mjs";
import bcrypt from "bcrypt";

const users = [
  { username: "alice", password: "test123", hasGames: true },
  { username: "bob", password: "test123", hasGames: false },
];

const cardData = [
  /* ... card data remains the same ... */
  {
    title:
      "They say 'I love you' for the first time... right after sex. With a smirk.",
    image: "image#1",
    index: 1,
  },
  {
    title: "You went in for a kiss. They went for a hug.",
    image: "image#2",
    index: 2,
  },
  {
    title: "You confessed your crush. They thought it was a joke and laughed.",
    image: "image#3",
    index: 4,
  },
  {
    title:
      "They only talk about their day… in voice notes longer than 7 minutes.",
    image: "image#4",
    index: 5,
  },
  {
    title:
      "Your partner gives you a pet name… and it’s the same one they gave their dog.",
    image: "image#5",
    index: 7,
  },
  {
    title: "They always post food pics. Never you.",
    image: "image#6",
    index: 9,
  },
  {
    title: "You sent a spicy pic. It was left on 'read' for 12 hours.",
    image: "image#7",
    index: 11,
  },
  {
    title: "They’ve neverintroduced you as their partner. Only as 'a friend'.",
    image: "image#8",
    index: 12,
  },
  {
    title: "They say you remind them of their ex… in a concerning tone.",
    image: "image#9",
    index: 14,
  },
  {
    title:
      "You spent hours crafting a romantic text. They replied with a meme.",
    image: "image#10",
    index: 17,
  },
  {
    title: "You finally meet their friends. They don’t know you exist.",
    image: "image#11",
    index: 18,
  },
  {
    title: "They always dodge taking photos with you.",
    image: "image#12",
    index: 20,
  },
  {
    title: "They asked if your parents are as clingy as you.",
    image: "image#13",
    index: 21,
  },
  {
    title: "They canceled your date. To go to their ex’s party.",
    image: "image#14",
    index: 24,
  },
  {
    title: "They gave you a mixtape. It had their ex’s name on it.",
    image: "image#15",
    index: 27,
  },
  {
    title: "They said 'I’d never date someone like you'... while dating you.",
    image: "image#16",
    index: 30,
  },
  {
    title: "They laugh during your heartfelt confession.",
    image: "image#17",
    index: 32,
  },
  {
    title: "They still wear the hoodie their ex gave them.",
    image: "image#18",
    index: 34,
  },
  {
    title: "They said your dreams were 'too much for someone like you'.",
    image: "image#19",
    index: 36,
  },
  {
    title: "They said you’re 'too nice' to love properly.",
    image: "image#20",
    index: 39,
  },
  {
    title:
      "They posted a TikTok: 'How to know you're settling' — with you in frame.",
    image: "image#21",
    index: 41,
  },
  {
    title: "They ask to open the relationship… during your anniversary dinner.",
    image: "image#22",
    index: 44,
  },
  {
    title:
      "You prepared a romantic date. They showed up high and forgot your name.",
    image: "image#23",
    index: 46,
  },
  {
    title: "They gave you a gift… it was clearly regifted.",
    image: "image#24",
    index: 48,
  },
  {
    title: "You found a 'breakup playlist' they’ve been curating for months.",
    image: "image#25",
    index: 51,
  },
  {
    title: "They ask for a break… right after you buy concert tickets.",
    image: "image#26",
    index: 53,
  },
  {
    title:
      "They left you a note saying 'We need to talk' and then went on vacation.",
    image: "image#27",
    index: 56,
  },
  {
    title: "They asked you to take down every photo you posted together.",
    image: "image#28",
    index: 58,
  },
  {
    title: "They live-tweeted your breakup in real time.",
    image: "image#29",
    index: 61,
  },
  {
    title: "You discover their secret finsta. It's 90% rants about you.",
    image: "image#30",
    index: 63,
  },
  {
    title: "They broke up with you… via playlist.",
    image: "image#31",
    index: 65,
  },
  {
    title:
      "They told you they had 'a weird dream' — it was about cheating on you and enjoying it.",
    image: "image#32",
    index: 67,
  },
  {
    title: "They only ever talk dirty in third person.",
    image: "image#33",
    index: 70,
  },
  {
    title: "They told their mom you were 'just a phase'.",
    image: "image#34",
    index: 72,
  },
  {
    title: "They said their therapist thinks you're the problem.",
    image: "image#35",
    index: 74,
  },
  {
    title:
      "They never told you they were seeing someone else — they just introduced you to her.",
    image: "image#36",
    index: 76,
  },
  {
    title:
      "They accidentally sent you screenshots of your own texts. With commentary.",
    image: "image#37",
    index: 78,
  },
  {
    title: "You were the third wheel in your own relationship.",
    image: "image#38",
    index: 80,
  },
  {
    title: "You walked in on them rehearsing a breakup speech.",
    image: "image#39",
    index: 82,
  },
  {
    title: "They confessed they cheated… at your birthday party.",
    image: "image#40",
    index: 84,
  },
  {
    title: "You found a box under their bed. Full of mementos from their ex.",
    image: "image#41",
    index: 86,
  },
  {
    title: "They proposed. You said yes. Turns out it was a dare.",
    image: "image#42",
    index: 88,
  },
  {
    title:
      "They asked you to pretend you're single. Because their ex is in town.",
    image: "image#43",
    index: 89,
  },
  {
    title: "They ghosted you after meeting your parents.",
    image: "image#44",
    index: 90,
  },
  {
    title: "They were engaged the whole time. You found out at their wedding.",
    image: "image#45",
    index: 92,
  },
  {
    title: "You found out they cheated… with your roommate… in your bed.",
    image: "image#46",
    index: 93,
  },
  {
    title: "You called your partner by your 5-year-long ex-partner's name.",
    image: "image#47",
    index: 95,
  },
  {
    title: "They broke up with you because their psychic told them to.",
    image: "image#48",
    index: 96,
  },
  {
    title:
      "They filmed your breakup and posted it as 'emotional closure content'.",
    image: "image#49",
    index: 98,
  },
  {
    title:
      "They listed you as an emergency contact. Then ghosted you for a month.",
    image: "image#50",
    index: 99,
  },
];

const runSetup = async () => {
  try {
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
      cardIndex REAL NOT NULL UNIQUE
    );

    CREATE TABLE games (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL,
      startTime TEXT DEFAULT CURRENT_TIMESTAMP,
      status TEXT NOT NULL CHECK(status IN ('ongoing', 'finished')),
      result TEXT CHECK(result IN ('won', 'lost')),
      totalCards INTEGER,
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
      await db.run(
        `INSERT INTO cards (title, image, cardIndex) VALUES (?, ?, ?)`,
        [card.title, card.image, card.index]
      );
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
          `INSERT INTO games (userId, status, result, totalCards) VALUES (?, ?, ?, ?)`,
          [userId, "finished", "won", 6]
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
            [gameId, i + 1, i - 2, "won", i]
          );
        }
      }
    }

    console.log("DB initialized.");
  } catch (err) {
    console.error("DB setup error:", err);
  }
};

runSetup();
