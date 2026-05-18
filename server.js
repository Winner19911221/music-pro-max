require("dotenv").config();

const express = require("express");
const session = require("express-session");
const passport = require("passport");
const GoogleStrategy = require("passport-google-oauth20").Strategy;

const app = express();

/* =========================
   SESSION CONFIG
========================= */
app.use(session({
  secret: process.env.SESSION_SECRET || "music_secret",
  resave: false,
  saveUninitialized: false
}));

app.use(passport.initialize());
app.use(passport.session());

/* =========================
   GOOGLE STRATEGY
========================= */
passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: "/auth/google/callback"
},
(accessToken, refreshToken, profile, done) => {
  return done(null, profile);
}));

passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((user, done) => {
  done(null, user);
});

/* =========================
   RUTAS OAUTH
========================= */

// 🔵 LOGIN GOOGLE
app.get("/auth/google",
  passport.authenticate("google", {
    scope: ["profile", "email"]
  })
);

// 🔵 CALLBACK GOOGLE
app.get("/auth/google/callback",
  passport.authenticate("google", {
    failureRedirect: "/"
  }),
  (req, res) => {
    res.redirect("/me");
  }
);

/* =========================
   USER INFO
========================= */
app.get("/me", (req, res) => {
  if (!req.user) {
    return res.send(`
      <h2>❌ No logueado</h2>
      <a href="/auth/google">Login con Google</a>
    `);
  }

  res.send(`
    <h2>🎧 Login exitoso</h2>
    <p>👤 ${req.user.displayName}</p>
    <img src="${req.user.photos?.[0]?.value}" width="100"/>
    <br><br>
    <a href="/logout">Cerrar sesión</a>
  `);
});

/* =========================
   LOGOUT
========================= */
app.get("/logout", (req, res) => {
  req.logout(() => {
    res.redirect("/");
  });
});

/* =========================
   HOME
========================= */
app.get("/", (req, res) => {
  res.send(`
    <h1>🎧 MUSIC PRO MAX</h1>
    <a href="/auth/google">🔐 Login con Google</a>
  `);
});

/* =========================
   START SERVER
========================= */
app.listen(3000, () => {
  console.log("🚀 SERVER RUNNING: http://localhost:3000");
});
