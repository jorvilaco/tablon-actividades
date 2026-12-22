-- Para la base de datos creada antes del 22/12/2026
ALTER TABLE activities ADD COLUMN puestos TEXT NOT NULL DEFAULT '';
ALTER TABLE activities ADD COLUMN serie TEXT NOT NULL DEFAULT '';
ALTER TABLE activities ADD COLUMN cada TEXT NOT NULL DEFAULT '';
ALTER TABLE signups ADD COLUMN puesto TEXT NOT NULL DEFAULT '';
