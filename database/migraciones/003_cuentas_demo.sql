-- CUENTAS DEMO · cada visita que pulsa «Probar sin registrarse» recibe una cuenta propia que caduca.
-- La crea backend/controllers/demo.js; la duración y la lista inicial están en backend/config/demo.js.
ALTER TABLE usuarios ADD COLUMN caduca TIMESTAMPTZ; -- NULL en las cuentas normales: nunca caducan.
CREATE INDEX ix_usuarios_caduca ON usuarios (caduca) WHERE caduca IS NOT NULL;

-- La app publicada no puede borrar cuentas: solo ejecutar esta función, que borra las demos caducadas.
-- SECURITY DEFINER la ejecuta con los permisos de quien la crea; search_path fijo impide suplantar tablas.
CREATE FUNCTION borrar_demos_caducadas() RETURNS INTEGER
LANGUAGE sql SECURITY DEFINER SET search_path = public, pg_temp AS $$
  WITH borradas AS (
    DELETE FROM usuarios WHERE caduca IS NOT NULL AND caduca < NOW() RETURNING id
  ), eventos AS (
    -- datos_contadores no tiene clave foránea: la actividad de la demo se borra aquí. La lista se borra en cascada.
    DELETE FROM datos_contadores WHERE id_usuario IN (SELECT id::text FROM borradas)
  )
  SELECT COUNT(*)::int FROM borradas;
$$;
-- Postgres deja ejecutar cualquier función a todos los usuarios: se retira y se concede solo a la app.
REVOKE ALL ON FUNCTION borrar_demos_caducadas() FROM PUBLIC;
