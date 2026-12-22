-- Lo que recoge cada persona y dónde lo deja
CREATE TABLE IF NOT EXISTS recoleccion (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  t INTEGER NOT NULL,                 -- cuándo se apuntó, milisegundos UTC
  material TEXT NOT NULL,
  cantidad INTEGER NOT NULL,
  destino TEXT NOT NULL,              -- refineria | facility
  region TEXT NOT NULL DEFAULT '',
  nota TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS recoleccion_t ON recoleccion (t);
