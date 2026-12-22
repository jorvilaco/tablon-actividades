-- Blog de propaganda: lo publican los oficiales y lo lee cualquiera
CREATE TABLE IF NOT EXISTS publicaciones (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  t INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  texto TEXT NOT NULL DEFAULT '',
  video TEXT NOT NULL DEFAULT '',     -- JSON {k: youtube|short|clip|twitch|streamable|tiktok, id} o vacío
  tags TEXT NOT NULL DEFAULT '[]'
);
CREATE INDEX IF NOT EXISTS publicaciones_t ON publicaciones (t);
