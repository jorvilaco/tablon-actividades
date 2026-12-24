-- Base de datos del tablón de actividades (Cloudflare D1)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,          -- ID de usuario de Discord
  name TEXT NOT NULL,
  avatar TEXT NOT NULL DEFAULT '',
  rank TEXT NOT NULL,           -- recluta | soldado | oficial | mando | fuera (no es del batallón)
  title TEXT NOT NULL DEFAULT '', -- nombre del rango en Discord (Cabo, Teniente…)
  checked INTEGER NOT NULL DEFAULT 0,
  roles TEXT NOT NULL DEFAULT '', -- JSON con los ID de sus roles de Discord
  admin INTEGER NOT NULL DEFAULT 0  -- 1 = lleva la web: cambia el estado de las sugerencias
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS oauth_states (
  state TEXT PRIMARY KEY,
  expires INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS activities (
  id TEXT PRIMARY KEY,
  tipo TEXT NOT NULL,
  titulo TEXT NOT NULL,
  t INTEGER NOT NULL,           -- inicio, milisegundos UTC
  dur INTEGER NOT NULL,         -- minutos
  region TEXT NOT NULL DEFAULT '',
  min INTEGER NOT NULL,
  max INTEGER NOT NULL DEFAULT 0,
  voz TEXT NOT NULL DEFAULT '',
  avisar TEXT NOT NULL DEFAULT '',
  nota TEXT NOT NULL DEFAULT '',
  r30 INTEGER NOT NULL DEFAULT 1,
  rep INTEGER NOT NULL DEFAULT 1,
  creator_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  cancelled INTEGER NOT NULL DEFAULT 0,
  msg_id TEXT,
  r30_sent INTEGER NOT NULL DEFAULT 0,
  last_rep INTEGER NOT NULL DEFAULT 0,
  min_sent INTEGER NOT NULL DEFAULT 0,
  closed INTEGER NOT NULL DEFAULT 0,
  puestos TEXT NOT NULL DEFAULT '',   -- JSON [{n:'Maquinista',c:1}]
  serie TEXT NOT NULL DEFAULT '',     -- id común de las que se repiten
  cada TEXT NOT NULL DEFAULT '',      -- dia | semana
  mapa TEXT NOT NULL DEFAULT '',      -- JSON {e:{x,y,t}, d:{x,y,t}} encuentro y destino (0..1)
  aportes TEXT NOT NULL DEFAULT '',   -- JSON [{k:'veh'|'mat', n, c}]
  dir TEXT NOT NULL DEFAULT '',       -- JSON [comandante, subcomandante, subcomandante]
  canal TEXT NOT NULL DEFAULT '',     -- canal donde se publicó el aviso ('' = CHANNEL_ID)
  texto TEXT NOT NULL DEFAULT ''      -- texto propio del aviso en lugar de la ficha
);
CREATE INDEX IF NOT EXISTS activities_t ON activities (t);

CREATE TABLE IF NOT EXISTS signups (
  activity_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  puesto TEXT NOT NULL DEFAULT '',
  PRIMARY KEY (activity_id, user_id)
);

-- Quién lleva cada vehículo o material (item = 'veh|Camión' o 'mat|Hormigón')
CREATE TABLE IF NOT EXISTS claims (
  activity_id TEXT NOT NULL,
  item TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created INTEGER NOT NULL,
  PRIMARY KEY (activity_id, item, user_id)
);

-- Qué rango puede crear cada tipo (el mando siempre puede todo)
CREATE TABLE IF NOT EXISTS perms (
  rank TEXT NOT NULL,
  tipo TEXT NOT NULL,
  PRIMARY KEY (rank, tipo)
);
INSERT OR IGNORE INTO perms (rank, tipo) VALUES
  ('recluta','logistica'),('recluta','recursos'),('recluta','construccion'),
  ('soldado','logistica'),('soldado','recursos'),('soldado','construccion'),('soldado','partisanos'),
  ('oficial','logistica'),('oficial','recursos'),('oficial','construccion'),('oficial','partisanos'),('oficial','instruccion'),('oficial','operacion');

-- Lo que cada persona deja en la facility (lo de la refinería va en la web de Aela)
CREATE TABLE IF NOT EXISTS recoleccion (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  t INTEGER NOT NULL,                 -- cuándo se apuntó, milisegundos UTC
  material TEXT NOT NULL,
  cantidad INTEGER NOT NULL,
  destino TEXT NOT NULL,              -- siempre facility
  region TEXT NOT NULL DEFAULT '',
  nota TEXT NOT NULL DEFAULT '',
  pedido TEXT NOT NULL DEFAULT ''     -- pedidos.id si cuenta para uno
);
CREATE INDEX IF NOT EXISTS recoleccion_t ON recoleccion (t);
CREATE INDEX IF NOT EXISTS recoleccion_pedido ON recoleccion (pedido, t);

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

-- Ajustes que cambian los altos cargos desde la web (lo que no esté aquí sale de wrangler.toml)
CREATE TABLE IF NOT EXISTS ajustes (
  k TEXT PRIMARY KEY,                 -- rangos | niveles | canales | menciones | avisos | portada | publico | pedidos | pruebas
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

-- Comentarios de la propaganda: los escriben los miembros y los lee cualquiera
CREATE TABLE IF NOT EXISTS comentarios (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL,              -- publicaciones.id
  user_id TEXT NOT NULL,
  t INTEGER NOT NULL,
  texto TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS comentarios_post ON comentarios (post_id, t);
