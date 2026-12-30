-- Weekly emails of new matches, the daily write limit, and the day each listing first appeared
ALTER TABLE people ADD COLUMN alerts INTEGER NOT NULL DEFAULT 0;
ALTER TABLE people ADD COLUMN field TEXT NOT NULL DEFAULT '';
ALTER TABLE people ADD COLUMN city TEXT NOT NULL DEFAULT '';
ALTER TABLE people ADD COLUMN alert_since TEXT NOT NULL DEFAULT '';
ALTER TABLE people ADD COLUMN next_alert TEXT NOT NULL DEFAULT '';
CREATE INDEX people_alerts ON people (alerts, next_alert);
CREATE TABLE usage (day TEXT NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, what));
CREATE TABLE listings (id TEXT PRIMARY KEY, first_seen TEXT NOT NULL);
