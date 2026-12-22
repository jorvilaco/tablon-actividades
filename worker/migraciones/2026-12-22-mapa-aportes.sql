ALTER TABLE activities ADD COLUMN mapa TEXT NOT NULL DEFAULT '';
ALTER TABLE activities ADD COLUMN aportes TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS claims (
  activity_id TEXT NOT NULL,
  item TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  PRIMARY KEY (activity_id, item, user_id)
);
