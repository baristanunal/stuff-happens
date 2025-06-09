import db from "../db/database.mjs";
import crypto from "crypto";
import { User } from "../models/UserModel.mjs";

export function getUserByEmail(email, password) {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM user WHERE email = ?";
    db.get(sql, [email], (err, row) => {
      if (err) return reject(err);
      if (!row) return resolve(false);

      const salt = row.salt;
      const db_hashedPassword = row.saltedPassword;

      crypto.scrypt(password, salt, 32, (err, hashedPassword) => {
        if (err) return reject(err);

        const match = crypto.timingSafeEqual(
          Buffer.from(db_hashedPassword, "hex"),
          hashedPassword
        );

        if (!match) resolve(false);
        else resolve(new User(row.id, row.name, row.email));
      });
    });
  });
}

export function getUserById(id) {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM user WHERE id = ?";
    db.get(sql, [id], (err, row) => {
      if (err) reject(err);
      else if (!row) resolve(undefined);
      else resolve(new User(row.id, row.name, row.email));
    });
  });
}
