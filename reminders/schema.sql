CREATE TABLE IF NOT EXISTS people (
  uid TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  name TEXT NOT NULL DEFAULT '',
  link_key TEXT NOT NULL,            -- in the links we email, so they work without signing in
  confirmed INTEGER NOT NULL DEFAULT 0,
  asked_on TEXT NOT NULL DEFAULT '', -- day of the last "confirm your email", and how many went that day
  asked INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS reminders (
  uid TEXT NOT NULL,
  listing TEXT NOT NULL,
  title TEXT NOT NULL,
  org TEXT NOT NULL,
  deadline TEXT NOT NULL,
  days TEXT NOT NULL,                -- days before the deadline, such as [7,1]
  next TEXT NOT NULL,                -- Indian date of the next email
  tries INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (uid, listing)
);
CREATE INDEX IF NOT EXISTS reminders_next ON reminders (next, uid);
