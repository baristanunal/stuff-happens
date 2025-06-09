import passport from "passport";
import LocalStrategy from "passport-local";
import { getUserByEmail as getUser } from "../dao/userDAO.mjs";

passport.use(
  new LocalStrategy({ usernameField: "email" }, async function verify(
    email,
    password,
    cb
  ) {
    try {
      const user = await getUser(email, password);
      if (!user)
        return cb(null, false, { message: "Incorrect email or password." });
      return cb(null, user);
    } catch (err) {
      return cb(err);
    }
  })
);

passport.serializeUser((user, cb) => cb(null, user));
passport.deserializeUser((user, cb) => cb(null, user));

export default passport;
