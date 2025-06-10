import dbPromise from "../db/database.mjs";
import bcrypt from "bcrypt";
import { User } from "../models/models.mjs";

export async function getUserByUsername(username, password) {
  const db = await dbPromise;

  const sql = "SELECT * FROM users WHERE username = ?";
  const row = await db.get(sql, [username]);

  if (!row) return false;

  const db_hashedPassword = row.hash; // bcrypt hash string (including salt inside)

  const match = await bcrypt.compare(password, db_hashedPassword);
  if (!match) return false;

  return new User(row.id, row.username, row.hash);
}

export async function getUserById(id) {
  const db = await dbPromise;

  const sql = "SELECT * FROM users WHERE id = ?";
  const row = await db.get(sql, [id]);

  if (!row) return false;

  return new User(row.id, row.username, row.hash);
}
