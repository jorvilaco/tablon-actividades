-- Ajustes que cambian los altos cargos desde la web (lo que no esté aquí sale de wrangler.toml)
CREATE TABLE IF NOT EXISTS ajustes (
  k TEXT PRIMARY KEY,                 -- rangos | niveles | canales | menciones | avisos | portada | pruebas
  v TEXT NOT NULL,                    -- JSON
  user_id TEXT NOT NULL,              -- quién lo cambió por última vez
  t INTEGER NOT NULL
);
-- Mensajes libres escritos desde la web y publicados por el bot
CREATE TABLE IF NOT EXISTS mensajes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  t INTEGER NOT NULL,
  canal TEXT NOT NULL,
  canal_n TEXT NOT NULL DEFAULT '',
  msg_id TEXT NOT NULL,
  texto TEXT NOT NULL
);
-- Canal donde se publicó el aviso, y texto propio en lugar de la ficha
ALTER TABLE activities ADD COLUMN canal TEXT NOT NULL DEFAULT '';
ALTER TABLE activities ADD COLUMN texto TEXT NOT NULL DEFAULT '';
