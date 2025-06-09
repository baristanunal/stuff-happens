import db from "../db.mjs";
import crypto from "crypto";
import { User } from "../models/UserModel.mjs";

export const getUserByEmail = (email, password) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM user WHERE email = ?";
    db.get(sql, [email], (err, row) => {
      if (err) reject(err);
      else if (row === undefined) resolve(false);
      else {
        const salt = row.salt;
        const db_hashedPassword = row.saltedPassword;

        crypto.scrypt(password, salt, 32, (err, hashedPassword) => {
          if (err) reject(err);
          if (
            !crypto.timingSafeEqual(
              Buffer.from(db_hashedPassword, "hex"),
              hashedPassword
            )
          )
            resolve(false);
          else resolve(new User(row.id, row.name, row.email));
        });
      }
    });
  });
};

export const getUserById = (id) => {
  return new Promise((resolve, reject) => {
    const sql = "SELECT * FROM user WHERE id = ?";
    db.get(sql, [id], (err, row) => {
      if (err) reject(err);
      else if (row === undefined) resolve(undefined);
      else resolve(new User(row.id, row.name, row.email));
    });
  });
};
