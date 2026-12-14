# Ejecutar m4rket en local

Abre la raíz m4rket, donde está este archivo, y ejecuta los comandos desde ella.

## Requisitos

- Git, Node.js y npm instalados. La raíz requiere Node 24, la versión indicada en .nvmrc y la que se usará en Vercel. No hace falta Node portable.
- Una base Postgres. El proyecto usa Neon, con una rama de datos dev para desarrollo. Hace falta conexión a internet; XAMPP ya no es necesario.

## Primera preparación

1. Prepara las dependencias:

```powershell
npm run setup
```

El setup instala las dependencias fijadas de los tres proyectos y crea backend/.env.local con una clave JWT aleatoria cuando falta. Conserva cualquier configuración existente y no toca la base de datos.

2. Completa backend/.env.local. [backend/.env.example](./backend/.env.example) explica cada variable:

| Variable | Qué es |
| --- | --- |
| DATABASE_URL | Dirección de Postgres con «-pooler»; la usa la API |
| DIRECT_URL | La misma base sin «-pooler»; crea las tablas |
| JWTSECRETA | Firma las sesiones; la genera setup |
| SUPERADMIN_PASSWORD | Contraseña que tendrán las cuentas admin y superAdmin |

3. Crea las tablas y carga los datos:

```powershell
npm run db:migrar
npm run db:semilla
```

Los dos comandos se pueden repetir: no duplican, modifican ni borran lo que ya existe. Cargan **164 productos genéricos**, cuatro por cada una de las 41 ubicaciones, y la lista completa de la cuenta demo.

El bucle de dibujo se inicia fuera de Angular para que el número de tarjetas no fuerce revisiones continuas de toda la interfaz. Se conservan las interacciones del mapa y del drawer. Consulta las medidas y las limitaciones en [pruebas](./docs/pruebas.md); todavía hay lecturas de detalle duplicadas entre ambos componentes.

En la app puedes añadir varios productos desde una misma búsqueda: el texto y los resultados se mantienen, también al consultar y cerrar una ficha. Pulsa la X de «Cerrar búsqueda» para limpiar el campo y volver a Tu Lista. Las búsquedas favoritas siguen apareciendo al abrir el campo vacío.

## Arranque habitual

```powershell
npm start
```

| Servicio | Dirección |
| --- | --- |
| Web y panel de trabajadores | http://127.0.0.1:4200 |
| App Ionic | http://127.0.0.1:4201 |
| API | http://127.0.0.1:3030/api |

Espera a que ambos clientes indiquen que han compilado. Ctrl+C detiene los procesos de ese arranque. También puedes iniciar servicios individuales con npm run start:api, npm run start:web y npm run start:mobile.

Los clientes usan /api y sus proxies de desarrollo. Utiliza este arranque para abrirlos; file:// y Live Server no proporcionan ese proxy.

## Cuentas demo

Contraseña de las cuentas de tipo usuario: **M4rketDemo!2026**. Las de admin y superAdmin usan la de SUPERADMIN_PASSWORD, en tu backend/.env.local.

| Correo | Rol |
| --- | --- |
| usuario@m4rket.test | usuario; app Ionic |
| admin@m4rket.test | admin; panel de trabajadores |
| superadmin@m4rket.test | superAdmin; panel y cuentas |
| pablo@m4rket.test, sara@m4rket.test, diego@m4rket.test | usuario |

El registro admite cuentas nuevas con su propia contraseña, de 8 caracteres como mínimo, y crea siempre cuentas de tipo usuario. Las de admin las crea un superAdmin desde el panel. Las cuentas universitarias y sus claves no se recuperan mediante los datos demo. El SQL inicial aporta seis usuarios, 164 productos genéricos, cuarenta y una ubicaciones y actividad ficticia; el [manifiesto](./database/demo-manifest.json) describe esa importación, no el estado posterior de una base utilizada.

## Comprobar y compilar

```powershell
npm run build
```

Genera web en dist/web/browser e Ionic en dist/mobile. También existen npm run build:web y npm run build:mobile. npm run build:vercel compila la app como lo hará Vercel, con las fotos incluidas. El motor y las fotos se incluyen desde sus fuentes; las compilaciones antiguas se han retirado del versionado.

Para verificar la conexión abre http://127.0.0.1:3030/api/dataset/productos: debe devolver JSON con ok: true. /api a secas devuelve 404 porque no tiene una ruta de bienvenida. npm run check:api prueba permisos, búsqueda y estadísticas en una base temporal que crea y borra en el mismo servidor; no toca la de trabajo.

Si la API no conecta, revisa DATABASE_URL y tu conexión a internet. La primera petición tras un rato sin uso tarda más, porque Neon se reactiva. Que el puerto 3030 esté escuchando no garantiza la conexión a la base. Espera a la compilación antes de usar los clientes; si persisten problemas de sesión, sal y vuelve a entrar con tu cuenta.

## Archivos locales

backend/.env.local, .local, node_modules y dist no se suben a GitHub. .local conserva respaldos privados, informes y material de preparación anterior; el arranque habitual no depende de ella. Los antiguos TAR están en .local/archivos-heredados.

## Límites de la entrega

Demo de navegador en local con datos ficticios. El dataset público conserva su ficha y buscador incompletos; la página corporativa /corp no se recuperó. La API comprueba sesión, rol y dueño de cada dato desde el núcleo 55. OVH, Prometheus, chatbot, dominio y pruebas en teléfono físico quedan fuera del alcance. Se conservan las fuentes Android/iOS, sin afirmar nuevas builds nativas.
