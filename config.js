(function (){
  'use strict';

  var crypto       = require("crypto"),
      session      = require("express-session"),
      RedisStore   = require('connect-redis')(session);

  // Never ship a fixed signing secret. Prefer SESSION_SECRET from the environment;
  // otherwise generate an ephemeral secret for this process (local/dev fallback).
  var sessionSecret = process.env.SESSION_SECRET;
  if (!sessionSecret || !String(sessionSecret).trim()) {
    sessionSecret = crypto.randomBytes(32).toString("hex");
    console.warn("SESSION_SECRET unset; using ephemeral per-process secret");
  }

  var baseSession = {
    name: 'md.sid',
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 3600000
    }
  };

  module.exports = {
    session: Object.assign({}, baseSession),

    session_redis: Object.assign({}, baseSession, {
      store: new RedisStore({host: "session-db"})
    })
  };
}());
