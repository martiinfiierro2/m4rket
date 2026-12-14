-- LÍMITES DE USO · contadores de backend/middleware/limitar.js; los máximos están en backend/config/limites.js.
-- Van en la base porque cada función de Vercel tiene su propia memoria y no ve las peticiones de las demás.
CREATE TABLE limites_uso (
  clave VARCHAR(100) PRIMARY KEY, -- Regla y huella de la IP, el correo o el usuario; nunca el dato original.
  cuenta INTEGER NOT NULL,
  caduca TIMESTAMPTZ NOT NULL
);
CREATE INDEX ix_limites_caduca ON limites_uso (caduca);
