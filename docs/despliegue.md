# Diario del despliegue: qué se hizo y por qué

Cómo pasa m4rket de funcionar en un ordenador a tener una dirección pública. Cada paso explica **cómo era antes, qué cambió, por qué y dónde está**. El [registro de cambios](./cambios.md) guarda el detalle técnico; este documento es para entender las decisiones.

Última actualización: 14/12/2026. Cada paso se guarda en un commit y cada fase termina con una subida a GitHub.

## Por dónde vamos

| Fase | Contenido | Estado |
| --- | --- | --- |
| 1 | Análisis de arquitectura y seguridad | Hecha |
| 2 | Preparar el código: permisos, Postgres y Vercel | Hecha |
| 3 | Límites de uso | Hecha |
| 4 | Base de datos de producción en Neon | Hecha |
| 5 | Publicar en Vercel, con control de ramas y accesos | Hecha |
| 6 | Comprobar la seguridad en la dirección pública y actualizar el README | Hecha |
| 7 | Opcional, ya publicada: cuenta demo para cada visita y capturas del panel para el portfolio | En curso |

La app está en **[m4rket.vercel.app](https://m4rket.vercel.app)**.

El 14/12/2026 se cambió el orden: primero publicar con seguridad y control; lo opcional, después.

## La idea general

| Parte | Dónde estará | Quién entra |
| --- | --- | --- |
| App móvil y su API | Vercel, pública | Cualquiera |
| Panel y API completa | Solo en local | El personal |
| Base de datos | Neon, en Frankfurt | Las dos API |

## Fase 1 · Análisis

Se revisó el código sin cambiar nada. Lo que impedía publicar:

- **Cualquiera podía crearse una cuenta de superAdmin.** El servidor aceptaba el rol que enviara el navegador.
- **Los permisos solo estaban en la pantalla.** Ocultar un botón no protege: la API se puede llamar sin usar la web.
- **Se podían ver y cambiar listas ajenas** cambiando un número en la petición.
- **La base era MariaDB**, y Neon solo ofrece Postgres.

No se encontraron contraseñas en las ramas publicadas en GitHub.

## Fase 2 · Preparar el código

### 2.1 Ramas

- **Qué:** etiqueta `original-abp-2024` sobre `main` y rama `feature/despliegue-vercel`.
- **Por qué:** la etiqueta marca para siempre el proyecto original del equipo. Así `main` podrá avanzar sin perder esa referencia.

### 2.2 Dependencias

- **Qué:** entran `pg` (conexión con Postgres) y `helmet` (cabeceras de seguridad). Salen `mysql`, `mysql2`, `sqlite3`, `fs`, `http`, `uuid` y `cors`. Node pasa a la versión 24.
- **Por qué:** cada paquete es código ajeno que hay que vigilar. Los avisos de seguridad del backend bajaron de 35 a 4, todos moderados. Vercel ya no admite Node 20.
- **`cors`:** servía para que otras webs llamaran a la API. La app la llama desde su misma dirección, así que es más seguro no permitirlo.

### 2.3 Una API pública y otra completa

- **Antes:** una sola API con todo.
- **Ahora:** [publica.js](../backend/app/publica.js) para la app y [completa.js](../backend/app/completa.js), que añade la administración. Comparten todo el código.
- **Por qué:** Vercel publicará solo la primera. Borrar un producto allí responde «no existe», porque esa ruta no está cargada. Lo que no se publica no se puede atacar.
- **Por qué no dos carpetas:** habría que corregir cada fallo dos veces.

### 2.4 Seguridad

| Antes | Ahora | Por qué |
| --- | --- | --- |
| El registro aceptaba cualquier rol | Siempre crea `usuario` | Nadie puede darse permisos a sí mismo |
| La lista usaba el usuario que enviaba el navegador | Usa el de la sesión | Ese dato lo puede cambiar cualquiera; la sesión va firmada |
| La sesión viajaba en la dirección de las fotos | Solo en una cabecera | Las direcciones quedan en historiales y registros |
| Los errores devolvían detalles internos | Un mensaje corto; el detalle queda en el servidor | Esos detalles ayudan a atacar |
| La foto de un producto admitía cualquier texto | Solo la cambia la subida de archivos | Ese texto se usaba para borrar el archivo anterior |
| Contraseñas sin mínimo | 8 caracteres o más | Las cortas se adivinan |

### 2.5 Neon

- **Qué:** un proyecto Postgres en Frankfurt con dos ramas de datos, `main` (producción) y `dev` (pruebas).
- **Por qué Frankfurt:** la API estará en la misma región. Cada petición hace varias consultas, y la distancia se paga en todas.
- **Por qué dos ramas:** son copias independientes. Un error en `dev` no llega a producción.
- **Por qué dos direcciones:**
  - `DATABASE_URL` lleva `-pooler`, un intermediario que reparte pocas conexiones entre muchas peticiones. Vercel puede abrir muchas funciones a la vez y agotaría las conexiones directas.
  - `DIRECT_URL` conecta sin intermediario. Crear tablas necesita una misma sesión de principio a fin.

### 2.6 De MariaDB a Postgres

Las dos usan SQL, pero no se comportan igual. Estas son las diferencias que afectaban al proyecto:

| Tema | MariaDB | Postgres | Solución |
| --- | --- | --- | --- |
| **Tildes y mayúsculas** | Las ignoraba al comparar, por la configuración de la base (`utf8mb4_unicode_ci`) | Las distingue: «platano» no encuentra «Plátano» | [busqueda.js](../backend/helpers/busqueda.js) quita tildes y mayúsculas en los dos lados, con la extensión `unaccent` |
| **Correo repetido** | `Ana@x.es` y `ana@x.es` eran iguales | Serían dos cuentas | Se guarda en minúsculas y el índice único compara en minúsculas |
| **Nombres con mayúsculas** | `idProd` funciona tal cual | Sin comillas lo lee como `idprod` y falla | Comillas en el SQL escrito a mano |
| **Recuentos** | `COUNT` llega como número | Llega como texto, porque admite cifras enormes | Se convierte a entero en la consulta |
| **Orden sin indicar** | Solía salir por `id` | Puede cambiar tras editar una fila, y la paginación repetiría productos | Todos los listados paginados ordenan por `id` |
| **Fechas** | `DATE_FORMAT` | No existe | `TO_CHAR` |
| **Número automático** | `AUTO_INCREMENT` se adelanta solo | No se entera de los `id` puestos a mano | La carga de datos adelanta el contador |
| **Decimales en un entero** | Los redondea | Da error | La API redondea los segundos de uso |

Otras decisiones:

- **Migraciones** ([database/migraciones](../database/migraciones)): archivos numerados que crean o cambian tablas. La base anota cuáles ha aplicado, así que repetir el comando no hace daño. Sustituyen a importar un SQL a mano en phpMyAdmin.
- **Todo o nada:** si una migración falla a medias, se deshace entera.
- **Datos de ejemplo repetibles** ([catalogo.sql](../database/catalogo.sql) y [semilla.sql](../database/semilla.sql)): si algo ya existe, no se duplica ni se modifica.
- **Contraseña del personal:** la de las cuentas de ejemplo está publicada en el README. Las de `admin` y `superAdmin` usan ahora `SUPERADMIN_PASSWORD`, que solo está en `.env.local`.
- **Conexión cifrada y comprobada:** además de cifrar, se verifica el certificado de Neon, para no hablar con un servidor que se haga pasar por él.
- **Pocas conexiones por función** (`CONEXIONES_MAXIMAS` en [conexionDB.js](../backend/database/conexionDB.js)): muchas funciones con muchas conexiones agotarían el límite.

**Qué se nota al usarlo:** hace falta internet, aunque no XAMPP. Tras unos minutos sin uso, Neon se duerme para no gastar, y la primera petición tarda algo más.

**Qué no se ha tocado:** la base MariaDB del ordenador sigue en XAMPP con sus datos, que no se han copiado a Neon.

### 2.7 Adaptar a Vercel

Vercel no tiene un servidor encendido: reparte **ficheros** y ejecuta **funciones** cuando llega una petición. Este paso prepara las dos cosas. Todavía no se ha publicado nada.

| Qué | Antes | Ahora | Por qué |
| --- | --- | --- | --- |
| **API** | Express arrancaba y se quedaba escuchando | [api/index.js](../api/index.js) entrega la API pública como función | Vercel convierte en función lo que encuentra en `api/`. Solo carga `publica.js`: el código de administración ni se sube en la función |
| **Configuración** | No existía | [vercel.json](../vercel.json): cómo compilar, región y rutas | Queda en el repositorio, y no en ajustes de una web que nadie recuerda |
| **Región** | — | Frankfurt (`fra1`) | Junto a Neon. Por defecto sería Estados Unidos |
| **Fotos** | Las entregaba Express | Se copian al compilar, con la misma dirección | Vercel busca primero un fichero y después la función. Son más rápidas y no gastan ejecuciones; la app no cambia |
| **Recargar en `/home`** | Lo resolvía el servidor de Angular | Las rutas sin extensión devuelven `index.html` | `/home` no es un fichero: es una pantalla de la app |
| **Chatbot** | Código desactivado que podía cargar un script de Google | Retirado | No se usaba, y era código ajeno con acceso a la página |
| **Iconos de Font Awesome** | Se descargaban de otra web | Retirados | La app no usaba ninguno |

**Cabeceras de seguridad.** Son instrucciones que el servidor da al navegador. La principal, `Content-Security-Policy`, le dice que solo ejecute código de la propia web: si alguien lograra colar un script, el navegador no lo ejecutaría. Para cumplirla hubo que cambiar dos cosas:

- El lector de modelos 3D usaba `eval`, que ejecuta texto como código. El paquete trae otra versión sin él y ahora se usa esa.
- Angular insertaba un pequeño script para cargar los estilos. Se desactivó con `inlineCritical: false`.

Se permiten los estilos en línea (`unsafe-inline` en `style-src`) porque Angular los necesita. También impide mostrar la app dentro de otra web. Se valoró incrustarla en el portfolio y se descartó: en el móvil quedaría pequeña y el arrastre del mapa chocaría con el desplazamiento de la página. El portfolio la enlazará.

**Caché.** Los archivos con código en el nombre (`main.3b1b….js`) se guardan un año, porque si cambian cambia su nombre. Fotos y modelos, un día.

**Qué queda por comprobar al publicar:** la simulación local sigue las reglas de Vercel, pero no es Vercel. Su documentación no dice de forma expresa qué dirección recibe Express tras la redirección a la función. Será lo primero que se mire en la fase 5.

### 2.8 Configuración y documentación

- **Un solo archivo de configuración local:** la API leía `backend/.env.local` y, además, el antiguo `backend/.env`. Ahora solo el primero. Con dos, un valor viejo podía usarse sin que nadie se diera cuenta.
- **Guías al día:** README con la tabla «Quiero cambiar…», arquitectura con el reparto en Vercel, y retiradas las menciones a MariaDB y a la rama `local` como lugar de trabajo.
- **`CLAUDE.md` en el repositorio:** son las instrucciones del proyecto para el asistente. Describía MariaDB y archivos que ya no existen.

### 2.9 Cierre de la fase

- **Qué:** compilaciones, pruebas, recorrido en navegador y subida a GitHub de la rama `feature/despliegue-vercel` y la etiqueta `original-abp-2024`. `main` no cambia.
- **Revisión de secretos antes de subir:** se buscaron las claves reales de `.env.local` en todos los commits nuevos. Después ya sería tarde: lo subido a GitHub puede quedar copiado aunque se borre.
- **El `backend/.env` antiguo** se ha borrado del ordenador: nada lo usaba.

## Fase 3 · Límites de uso

- **Antes:** se podían probar contraseñas o crear cuentas sin parar.
- **Ahora:** la API cuenta las peticiones y, al pasarse, responde «Demasiados intentos. Vuelve a probar en 10 minutos».

| Acción | Máximo | Por qué |
| --- | --- | --- |
| Iniciar sesión | 20 cada 15 minutos por conexión y 50 por hora por correo | Adivinar una contraseña requiere miles de intentos |
| Registrarse | 10 por hora por conexión y 200 al día entre todos | Evita que llenen la base de cuentas falsas |
| Cambiar la lista y guardar actividad | 400 por minuto y 4000 al día por cuenta | Deja margen para vaciar una lista entera, pero no para saturar la base |

Los números están en [limites.js](../backend/config/limites.js).

- **Por qué se cuenta en Postgres:** Vercel puede atender dos peticiones con funciones distintas, y cada una tiene su memoria. La base es lo único que comparten.
- **Qué se guarda:** una huella de la dirección IP o del correo, no el dato. Así la tabla no sirve para identificar a nadie.
- **Cómo se sabe la IP:** en Vercel la indica Vercel. La que escriba el visitante se ignora, porque podría cambiarla en cada intento.
- **Inconveniente conocido:** si alguien agota los intentos de un correo, su dueño también espera hasta una hora.

La tabla se crea con [002_limites_uso.sql](../database/migraciones/002_limites_uso.sql), ya aplicada en `dev`. Sin ella, acceso, registro y lista devuelven error.

## Fase 4 · Base de datos de producción

Un solo comando, `npm run db:produccion`, prepara la rama `main` de Neon. Se puede repetir sin duplicar nada. Se ejecutó el 14/12/2026: 164 productos y ninguna cuenta.

| Decisión | Por qué |
| --- | --- |
| **Solo el catálogo**, separado en [catalogo.sql](../database/catalogo.sql) | Las cuentas de ejemplo tienen su contraseña en el README: cualquiera entraría con ellas |
| **Ninguna cuenta de administración** | Lo que no existe no se puede atacar |
| **Un usuario de Postgres propio para la app**, `m4rket_app` | El usuario principal puede borrarlo todo. Este solo tiene los permisos que la app necesita |
| **Archivo aparte**, `backend/.env.produccion.local` | Así `npm start` nunca se conecta a producción por error. Git lo ignora |
| **El comando se niega a usar la dirección de `dev`** | Evita confundir las dos bases |

Permisos de `m4rket_app` (`PERMISOS_APP` en [base-datos.cjs](../scripts/base-datos.cjs)):

| Tabla | Puede |
| --- | --- |
| Productos, ubicaciones y promociones | Solo leer |
| Usuarios | Leer y crear. No cambiar roles ni borrar |
| Actividad | Leer y añadir |
| Lista de la compra y límites de uso | Leer, añadir, cambiar y borrar |
| Lo demás | Nada; tampoco crear ni borrar tablas |

Es una segunda barrera: si un fallo de la API permitiera colar una consulta, Postgres la rechazaría. Lo que no evita es que esa consulta leyera la tabla de usuarios, con los correos y las contraseñas cifradas.

## Fase 5 · Publicar en Vercel

### 5.1 Solo publica `main`

- **Antes:** Vercel crea por defecto una web de prueba con cada rama que se sube a GitHub.
- **Ahora:** `git.deploymentEnabled`, en [vercel.json](../vercel.json), lo desactiva en todas menos en `main`.
- **Por qué:** subir una rama de trabajo no debe publicar nada. El único camino a producción es aprobar el cambio en `main`.

### 5.2 El trabajo pasa a `main`

- **Qué:** petición de cambios n.º 1 en GitHub, fusionada con *Create a merge commit*.
- **Por qué así:** conserva cada commit. *Squash* los habría juntado en uno. El original del equipo sigue en la etiqueta `original-abp-2024`.

### 5.3 Proteger `main`

- **Antes:** un `git push` podía cambiar o borrar `main` directamente.
- **Ahora:** solo se entra por petición de cambios; no se puede borrar ni reescribir, sin excepciones.
- **Dónde:** GitHub, Settings → Rules → Rulesets, «Proteger main».

### 5.4 Importar el proyecto

- **Qué:** proyecto `m4rket` en Vercel, con el ajuste **Other** y la raíz `./`. La compilación la indica `vercel.json`.
- **Por qué Other:** Vercel detectó dos aplicaciones y propuso *Services*, que publica varias juntas. El panel no se publica.

### 5.5 Las dos variables

- **Qué:** `DATABASE_URL` y `JWTSECRETA`, secretas y solo para producción.
- **Por qué no `DIRECT_URL`:** es la clave del propietario, que puede borrar la base. No sale del ordenador.

### 5.6 Primera publicación

- **Qué:** publicada el 14/12/2026. Registro, acceso, búsqueda, lista y mapa 3D probados en la dirección pública.
- **Duda resuelta:** la función recibe la ruta completa (`/api/productos`), así que las rutas de Express funcionan sin cambios.

### 5.7 Publicación manual

- **Antes:** cada merge en `main` llegaba al público al terminar de compilar.
- **Ahora:** la versión nueva espera a que se pulse **Promote**.
- **Dónde:** Vercel, Settings → Environments → Production → *Auto-assign Custom Production Domains*, desactivado.

## Fase 6 · Comprobar la web publicada

### 6.1 Revisión de seguridad

Se probó desde fuera, con dos cuentas temporales que se borraron al terminar.

| Intento | Resultado |
| --- | --- |
| Registrarse como superAdmin | La cuenta se crea como `usuario` |
| Ver, cambiar o borrar la lista de otra cuenta | No se puede |
| Falsificar una sesión: otro rol, sin firma o con claves habituales | Rechazado |
| Usar el panel o editar productos con una sesión normal | Esas rutas no existen |
| Meter SQL en la búsqueda, los filtros o el acceso | Se trata como texto o se rechaza |
| Ejecutar un script en línea o de otra web, o enviar datos fuera | Lo bloquea el navegador |
| Mostrar la app dentro de otra web | Bloqueado |
| Probar contraseñas sin parar, falsificando la IP | Bloqueo de 15 minutos |
| Leer `.env`, `.git` o la configuración | No accesibles |

**Detalle menor pendiente:** pedir una página negativa de productos (`desde=-5`) devuelve un error 500 en lugar de un 400. No muestra datos internos ni afecta al uso.

Esta revisión cubre los ataques habituales; no sustituye una auditoría externa. La verificación en dos pasos de GitHub, Vercel y Neon protege las cuentas desde las que se controla todo.

### 6.2 Documentación

README con la dirección pública, este diario y las reglas de publicación de [CLAUDE.md](../CLAUDE.md).

### 6.3 Publicación manual comprobada

El merge de la petición de cambios n.º 2 se compiló y quedó esperando, sin llegar al público, hasta pulsar **Promote** en Vercel.

## Fase 7 · Mejoras ya publicada

### 7.1 Cuenta demo para cada visita

- **Antes:** para probar la app había que registrarse.
- **Ahora:** «Probar sin registrarse», en el acceso, y la dirección `/demo`, para enlazar desde el portfolio, entran sin formulario.
- **Por qué una cuenta por visita:** una cuenta compartida la podría vaciar una persona antes de que entre otra. Así, cada visita recibe su propia cuenta, con la misma lista de ejemplo. Volver a `/demo` desde el mismo navegador reutiliza la suya.
- **Sin reinicio nocturno:** cada cuenta demo caduca a las 24 horas. La siguiente visita borra las caducadas, con su lista y su actividad.
- **Seguridad:** la cuenta no tiene correo real ni contraseña conocida, y no se puede usar en el acceso normal. Es una cuenta `usuario` como cualquier otra. La app publicada no puede borrar cuentas: solo ejecutar `borrar_demos_caducadas()`, que borra demos caducadas. Una IP puede crear 20 demos por hora, y entre todas, 500 al día.
- **Dónde se cambia:** duración y lista de ejemplo, en [backend/config/demo.js](../backend/config/demo.js); límites, en [backend/config/limites.js](../backend/config/limites.js); tabla y función, en [003_cuentas_demo.sql](../database/migraciones/003_cuentas_demo.sql).
- **Orden para publicar:** primero la migración en producción, con `npm run db:produccion`; después el merge y **Promote**. La migración solo añade, así que la versión publicada sigue funcionando entre los dos pasos.

## Variables de entorno

Son los valores que cambian según dónde se ejecute la aplicación, y los secretos. Nunca van en el código.

| Variable | En tu ordenador | En Vercel | Motivo |
| --- | --- | --- | --- |
| `DATABASE_URL` | Sí, rama `dev` | Sí, rama `main` | La API la necesita para conectarse |
| `JWTSECRETA` | Sí | Sí, **una distinta** | Si se filtrara la local, no serviría para entrar en la publicada |
| `DIRECT_URL` | Sí; la de producción, en `.env.produccion.local` | No | Solo crea tablas, y eso se hace desde tu ordenador |
| `SUPERADMIN_PASSWORD` | Sí | No | Solo se usa al cargar los datos |
| `PORT`, `MAXSIZEUPLOAD`, `PATHUPLOAD` | Sí | No | Vercel no abre puertos, y allí no se suben fotos |

Cuantos menos secretos haya en Vercel, menos se puede perder.

## Comandos

| Quiero… | Comando |
| --- | --- |
| Crear o actualizar las tablas | `npm run db:migrar` |
| Cargar los datos de ejemplo | `npm run db:semilla` |
| Preparar la base de producción | `npm run db:produccion` |
| Probar la API en una base temporal | `npm run check:api` |
| Arrancar todo | `npm start` |
| Compilar igual que Vercel | `npm run build:vercel` |

Los dos primeros actúan sobre la base de `DIRECT_URL` de `.env.local`; el tercero, sobre la de `.env.produccion.local`. Todos muestran a cuál se conectan.

## Palabras que aparecen

- **Función serverless:** el servidor solo existe mientras atiende una petición. No hay un ordenador encendido todo el día.
- **Cabecera HTTP:** un dato que acompaña a cada respuesta y que el navegador lee antes de mostrarla.
- **Variable de entorno:** un valor que se configura fuera del código, como una contraseña.
- **Migración:** un cambio de la estructura de la base guardado como archivo.
- **Semilla (*seed*):** los datos iniciales de ejemplo.
- **Pooler:** intermediario que comparte pocas conexiones entre muchas peticiones.
