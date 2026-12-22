-- Sugerencias para la web, votos y estado de cada una
CREATE TABLE IF NOT EXISTS sugerencias (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  t INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  texto TEXT NOT NULL DEFAULT '',
  estado TEXT NOT NULL DEFAULT 'nueva',   -- nueva | estudio | marcha | hecha | descartada
  respuesta TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS votos (
  sugerencia_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  PRIMARY KEY (sugerencia_id, user_id)
);
-- Quien lleva la web: puede cambiar el estado de las sugerencias (se pone a mano en la base de datos)
ALTER TABLE users ADD COLUMN admin INTEGER NOT NULL DEFAULT 0;
