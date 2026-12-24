-- Pedidos de material: lo que hace falta, con su barra de progreso
CREATE TABLE IF NOT EXISTS pedidos (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,                 -- dia (vuelve a cero cada medianoche, hora de España) | puntual | rares
  material TEXT NOT NULL,
  cantidad INTEGER NOT NULL,
  para TEXT NOT NULL DEFAULT '',      -- para qué es o dónde se deja
  user_id TEXT NOT NULL,
  t INTEGER NOT NULL,
  cerrado INTEGER NOT NULL DEFAULT 0  -- cuándo se cerró, 0 = abierto
);
-- Lo que se deja en la facility puede contar para un pedido
ALTER TABLE recoleccion ADD COLUMN pedido TEXT NOT NULL DEFAULT '';
CREATE INDEX IF NOT EXISTS recoleccion_pedido ON recoleccion (pedido, t);
-- Roles de Discord de cada persona (JSON), para saber quién ve los pedidos. Se vuelven a leer en cuanto entre.
ALTER TABLE users ADD COLUMN roles TEXT NOT NULL DEFAULT '';
UPDATE users SET checked=0;
