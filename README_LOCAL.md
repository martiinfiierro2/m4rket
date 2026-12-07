# Ejecutar m4rket en local

La recuperación se desarrolla en la rama local. Abre la raíz m4rket, donde está este archivo, y ejecuta los comandos desde ella.

## Requisitos

- Git, Node.js y npm instalados. La raíz requiere Node ≥20; se han comprobado Node 20.20.1 y 24.15.0. .nvmrc conserva la referencia opcional 20.20.1. No hace falta Node portable.
- MariaDB disponible, por ejemplo la incluida en XAMPP. En esta máquina usa 127.0.0.1:3306.
- Una cuenta MariaDB con permisos suficientes para importar el esquema; la cuenta de ejecución necesita acceso a m4rket_local.

## Primera preparación

1. Selecciona la rama local y ejecuta:

```powershell
git switch local
npm run setup
```

El setup instala las dependencias fijadas de los tres proyectos y crea backend/.env.local con una clave JWT aleatoria cuando falta. Conserva cualquier configuración existente. No instala ni inicia MariaDB y no importa datos. Omite los scripts de instalación de SQLite: esta recuperación utiliza MariaDB.

2. Inicia MySQL/MariaDB desde XAMPP. En phpMyAdmin importa [database/m4rket_local.sql](./database/m4rket_local.sql). El script crea la base m4rket_local y las diez tablas, e introduce datos demo sin borrar tablas ni actualizar registros existentes. No es un respaldo de la antigua base universitaria.

3. Configura los campos de backend/.env.local:

```dotenv
PORT=3030
HOSTBD=127.0.0.1
PORTBD=3306
BD=m4rket_local
USERBD=tu_usuario_mariadb
PWDBD=tu_clave_mariadb
```

Conserva JWTSECRETA y los demás valores generados. El ejemplo de backend/.env.example usa root sin contraseña; ajústalo a tu instalación. En esta copia ya está configurada la cuenta m4rket_app: conserva sus valores. Las cuentas MariaDB son distintas de las cuentas de la aplicación.

4. El SQL inicial ya incluye **164 productos genéricos**, cuatro por cada una de las 41 ubicaciones de la maqueta, con sus imágenes SVG y la lista completa de la cuenta demo. No hace falta importar un lote adicional.

En esta instalación se conservan las 40 ubicaciones existentes: el catálogo contiene **160 productos** sin marcas comerciales. La lista del usuario de trabajo está vacía para añadir artículos manualmente; la cuenta demo mantiene el conjunto completo para las pruebas de carga. La posición que habías eliminado no se recrea.

Para sustituir el catálogo de otra instalación anterior existe [database/sustituir-catalogo.sql](./database/sustituir-catalogo.sql). **Este script borra los productos y sus filas dependientes de listas, asignaciones y promociones**; requiere un respaldo previo. Conserva usuarios, ubicaciones, campañas e historial estadístico. Los intervalos de tiempo conservan sus datos y pierden el enlace a una línea de lista retirada. Llena la lista demo y permite indicar otro usuario mediante SET @usuario_lista = ID; antes de importarlo. Aquí ya está aplicado; no necesitas repetirlo.

El bucle de dibujo se inicia fuera de Angular para que el número de tarjetas no fuerce revisiones continuas de toda la interfaz. Se conservan las interacciones del mapa y del drawer. Consulta las medidas y las limitaciones en [pruebas](./docs/pruebas.md); todavía hay lecturas de detalle duplicadas entre ambos componentes.

En la app puedes añadir varios productos desde una misma búsqueda: el texto y los resultados se mantienen, también al consultar y cerrar una ficha. Pulsa la X de «Cerrar búsqueda» para limpiar el campo y volver a Tu Lista. Las búsquedas favoritas siguen apareciendo al abrir el campo vacío.

## Arranque habitual

Con MariaDB iniciada:

```powershell
npm start
```

| Servicio | Dirección |
| --- | --- |
| Web y panel de trabajadores | http://127.0.0.1:4200 |
| App Ionic | http://127.0.0.1:4201 |
| API | http://127.0.0.1:3030/api |

Espera a que ambos clientes indiquen que han compilado. Ctrl+C detiene los procesos de ese arranque; MariaDB se controla desde XAMPP. También puedes iniciar servicios individuales con npm run start:api, npm run start:web y npm run start:mobile.

Los clientes usan /api y sus proxies de desarrollo. Utiliza este arranque para abrirlos; file:// y Live Server no proporcionan ese proxy.

## Cuentas demo

Contraseña compartida: **M4rketDemo!2026**.

| Correo | Rol |
| --- | --- |
| usuario@m4rket.test | usuario; app Ionic |
| admin@m4rket.test | admin; panel de trabajadores |
| superadmin@m4rket.test | superAdmin; panel y cuentas |
| pablo@m4rket.test, sara@m4rket.test, diego@m4rket.test | usuario |

El registro admite cuentas nuevas con su propia contraseña. Las cuentas universitarias y sus claves no se recuperan mediante los datos demo. El SQL inicial aporta seis usuarios, 164 productos genéricos, cuarenta y una ubicaciones y actividad ficticia; el [manifiesto](./database/demo-manifest.json) describe esa importación, no el estado posterior de una base utilizada.

## Comprobar y compilar

```powershell
npm run build
```

Genera web en dist/web/browser e Ionic en dist/mobile. También existen npm run build:web y npm run build:mobile. El motor y las fotos se incluyen desde sus fuentes; las compilaciones antiguas se han retirado del versionado.

Para verificar la conexión abre http://127.0.0.1:3030/api/dataset/productos: debe devolver JSON con ok: true. /api a secas devuelve 404 porque no tiene una ruta de bienvenida. El verificador npm run check:api realiza escrituras de prueba; úsalo únicamente sobre una base de demostración y revisa [las pruebas documentadas](./docs/pruebas.md).

Si aparece Access denied, revisa USERBD/PWDBD y los permisos de MariaDB. Que el puerto 3030 esté escuchando no garantiza la conexión a la base. Espera a la compilación antes de usar los clientes; si persisten problemas de sesión, sal y vuelve a entrar con tu cuenta.

## Archivos locales

backend/.env.local, .local, node_modules y dist no se suben a GitHub. .local conserva respaldos privados, informes y material de preparación anterior; el arranque habitual no depende de ella. Los antiguos TAR están en .local/archivos-heredados. Mantén intactos los datos de MariaDB y su configuración al limpiar material de trabajo.

## Límites de la entrega

Demo de navegador en local con datos ficticios. El dataset público conserva su ficha y buscador incompletos; la página corporativa /corp no se recuperó. La política de permisos de la API mantiene el comportamiento original acordado. OVH, Prometheus, chatbot, dominio y pruebas en teléfono físico quedan fuera del alcance. Se conservan las fuentes Android/iOS, sin afirmar nuevas builds nativas.
