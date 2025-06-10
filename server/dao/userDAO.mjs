import dbPromise from "../db/database.mjs";
import crypto from "crypto";
import { User } from "../models/models.mjs";

export async function getUserByUsername(username, password) {
  const db = await dbPromise;

  const sql = "SELECT * FROM users WHERE username = ?";
  const row = await db.get(sql, [username]);

  if (!row) return false;

  const salt = row.salt;
  const db_hashedPassword = row.hash;

  // Promisify crypto.scrypt to await it
  const hashedPassword = await new Promise((resolve, reject) => {
    crypto.scrypt(password, salt, 32, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });

  const match = crypto.timingSafeEqual(
    Buffer.from(db_hashedPassword, "hex"),
    hashedPassword
  );

  if (!match) return false;

  return new User(row.id, row.username, db_hashedPassword);
}

export async function getUserById(id) {
  const db = await dbPromise;

  const sql = "SELECT * FROM users WHERE id = ?";
  const row = await db.get(sql, [id]);

  if (!row) return false;

  return new User(row.id, row.username, row.hash);
}
