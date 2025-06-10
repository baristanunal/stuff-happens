import dayjs from "dayjs";

function User(id, username, passwordHash) {
  this.id = id;
  this.username = username;
  this.passwordHash = passwordHash; // optional, if preloaded with user data
}

function Card(id, name, image, index) {
  this.id = id;
  this.name = name;
  this.image = image;
  this.index = index;
}

function Game(id, userId, startedAt, won, rounds) {
  this.id = id;
  this.userId = userId;
  this.startedAt = dayjs(startedAt).format("YYYY-MM-DD HH:mm:ss");
  this.won = won;
  this.rounds = rounds; // optional, if preloaded with round data
}

function Round(id, gameId, roundNumber, cardId, result, guessedIndex) {
  this.id = id;
  this.gameId = gameId;
  this.roundNumber = roundNumber;
  this.cardId = cardId;
  this.result = result; // 'won' | 'lost' | 'initial'
  this.guessedIndex = guessedIndex; // null if initial or lost due to timeout
}

export { User, Card, Game, Round };
