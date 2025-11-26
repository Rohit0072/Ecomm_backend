import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import User from "../models/User.js";
import bcrypt from "bcrypt";

export default function configurePassport() {
  //Local Strategy
  passport.use(
    new LocalStrategy(
      { usernameField: "email", passwordField: "password" },
      async (email, password, done) => {
        try {
          const user = await User.findOne({ email });
          if (!user) return done(null, false, { message: "User not found" });

          const match = await bcrypt.compare(password, user.password);
          if (!match) return done(null, false, { message: "Invalid password" });

          return done(null, user);
        } catch (err) {
          return done(err);
        }
      }
    )
  );

  //GOOGLE STRATEGY
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "http://localhost:3000/auth/google/callback",
      userProfileURL: "https://www.googleapis.com/oauth2/v3/userinfo"
    },
    async (accessToken, refreshToken, profile, done) => {
      try {
        const email = profile.emails[0].value;
        let user = await User.findOne({ email });

        if (user) {
          if (!user.googleId) {
            user.googleId = profile.id;
            await user.save();
          }
          return done(null, user);
        }

        user = new User({
          first_name: profile.name?.givenName || "",
          last_name: profile.name?.familyName || "",
          email: email,
          googleId: profile.id,
          password: null,
          address: {},
          phone: ""
        });

        await user.save();
        return done(null, user);

      } catch (err) {
        return done(err);
      }
    }
  )
);


  // SERIALIZE / DESERIALIZE
  passport.serializeUser((user, done) => done(null, user._id));

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
}
