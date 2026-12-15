# API de m4rket

Express y Sequelize sobre Postgres. Un solo código con dos entradas:

| Entrada | Rutas | Uso |
| --- | --- | --- |
| `app/publica.js` | `routes/publicas` | App móvil; es la única que se publicará |
| `app/completa.js` | Las públicas, `routes/web` y `routes/admin` | Local, con el panel (`index.js`) |

## Quiero cambiar…

| Quiero cambiar… | Archivo |
| --- | --- |
| Qué puede hacer la app desde internet | `routes/publicas/` |
| Una ruta del panel | `routes/admin/` |
| Qué roles entran en la administración | `routes/admin/index.js`; cuentas, en `routes/admin/usuarios.js` |
| Longitud de la contraseña y datos del registro | `middleware/validar-usuario.js` |
| Cantidad máxima por línea (`CANTIDAD_MAXIMA`) | `routes/publicas/listaCompra.js` |
| Campos editables de un producto (`CAMPOS_EDITABLES`) | `controllers/productos.js` |
| Cuántos intentos de acceso, registros, demos y cambios se admiten | `config/limites.js` |
| Duración de la sesión (`DURACION_SESION`) | `helpers/jwt.js` |
| Cuenta demo: duración y lista de ejemplo | `config/demo.js` |
| Cómo se compara el texto al buscar | `helpers/busqueda.js` |
| Conexiones simultáneas a la base (`CONEXIONES_MAXIMAS`) | `database/conexionDB.js` |
| Tablas | Un archivo nuevo en `../database/migraciones/` |
| Qué puede hacer la app publicada en la base (`PERMISOS_APP`, `FUNCIONES_APP`) | `../scripts/base-datos.cjs` |
| Cabeceras y respuesta ante errores | `app/crear-app.js`; las de la app publicada, en `../vercel.json` |
| Variables obligatorias para arrancar | `config/entorno.js` |

## Pruebas

`npm run check:api`, desde la raíz, crea una base temporal, ejecuta todas las pruebas y la borra. `npm test`, en esta carpeta, ejecuta solo las que no necesitan datos.

[Instalación y cuentas](../README_LOCAL.md) · [Arquitectura y datos](../docs/arquitectura.md).
