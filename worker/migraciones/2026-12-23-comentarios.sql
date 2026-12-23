-- Comentarios de la propaganda: los escriben los miembros y los lee cualquiera
CREATE TABLE IF NOT EXISTS comentarios (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,              -- publicaciones.id
  user_id TEXT NOT NULL,
  t INTEGER NOT NULL,
  texto TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS comentarios_post ON comentarios (post_id, t);
