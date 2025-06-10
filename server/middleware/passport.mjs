import passport from "passport";
import LocalStrategy from "passport-local";
import { getUserByUsername as getUser } from "../dao/userDAO.mjs";

passport.use(
  new LocalStrategy({ usernameField: "username" }, async function verify(
    username,
    password,
    cb
  ) {
    try {
      const user = await getUser(username, password);
      if (!user)
        return cb(null, false, { message: "Incorrect username or password." });
      return cb(null, user);
    } catch (err) {
      return cb(err);
    }
  })
);

passport.serializeUser((user, cb) => cb(null, user));
passport.deserializeUser((user, cb) => cb(null, user));

export default passport;
