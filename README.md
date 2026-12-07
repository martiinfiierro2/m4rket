# m4rket
[ABPGC23] Proyecto de Contenidos del grupo 4AM de ABP 2023/24

## Organización de las carpetas

El repositorio y sus archivos están directamente en `C:\Users\Martin\OneDrive\Documentos\Github\m4rket`. Abre esa carpeta en el editor y ejecuta los comandos desde ella:

```powershell
cd "C:\Users\Martin\OneDrive\Documentos\Github\m4rket"
git branch
```

La estructura de esta instalación es:

```text
m4rket/
├── .git/       Metadatos Git y respaldo original privado en respaldo-original.git.
├── backend/    API y configuración local.
├── frontend/   Panel Angular y aplicación Ionic.
├── database/   SQL con esquema y datos de demostración.
├── scripts/    Preparación, arranque y comprobación.
├── uploads/    Fotografías recuperadas.
├── dist/       Compilaciones generadas; ignoradas por Git.
└── .local/     Archivos auxiliares y pruebas; opcional, ignorado por Git.
```

La rama de recuperación se llama `local`, separada de `main`. Las ramas se seleccionan con Git dentro de esta misma carpeta. El espejo original se conserva en `.git/respaldo-original.git` como archivo privado de esta instalación, y el remoto `espejo-local` apunta a él.

`.local`, con punto, guarda los archivos de preparación anteriores. El arranque normal usa Node/npm instalados y MariaDB de XAMPP. La [guía local](./README_LOCAL.md) detalla el entorno y las cuentas demo.

## Código de la app móvil

El código móvil está en `frontend/user-view/VersionMovil/src`:

```text
src/
├── app/
│   ├── core/                      Guards y servicios de API.
│   ├── features/
│   │   ├── auth/
│   │   │   ├── pages/              Login, registro y recuperación.
│   │   │   └── styles/             Estilos compartidos del acceso y registro.
│   │   └── supermercado/
│   │       ├── pages/home/         Pantalla principal.
│   │       ├── components/         Drawer e integración del motor.
│   │       ├── engine/             Escena, entidades, renderizado y recursos.
│   │       └── services/           Servicios propios del supermercado.
│   └── shared/layouts/            Layouts originales.
├── assets/                        Imágenes, modelos, texturas y shaders.
├── environments/                  Desarrollo y producción, sin duplicados.
├── theme/                         Variables de Ionic.
└── global.scss y archivos de arranque de Ionic/Angular.
```

La [guía de la estructura móvil](./docs/estructura-src-movil-20261203.md) explica cada carpeta y contiene el mapa de los 54 archivos trasladados. Las URL `/login`, `/registro`, `/home` y `/api` se conservan. Favoritos y métodos existentes se mantienen por indicación del usuario.

## Ramas y sincronización con GitHub

Destino personal público: [martiinfiierro2/m4rket](https://github.com/martiinfiierro2/m4rket). La copia histórica contiene 21 ramas originales, con sus commits, autores y fechas. `main` conserva la línea histórica del proyecto; el espejo local mantiene el commit original `70c9d37a`. La copia pública retira credenciales y, por ello, sus hashes difieren. La recuperación se desarrolla en `local`. `local` identifica la rama de recuperación y `m4rket` la carpeta del proyecto.

En esta copia, `origin` apunta al repositorio personal y `espejo-local` al respaldo privado `.git/respaldo-original.git`. En GitHub se conservan las 21 ramas históricas de la copia revisada y la rama de recuperación `local`, separada de `main`.

Cada apartado empieza con diagnóstico y propuesta para aprobación del usuario. Tras aplicar lo autorizado, se explican el código, sus motivos y la validación en el chat y en el README. **El commit y el push de `local` requieren autorización posterior expresa del usuario; no se publican automáticamente.** Los nuevos archivos de prueba serán temporales y se eliminarán después de ejecutar las comprobaciones, por indicación del usuario; sus resultados quedarán documentados. Tras el primer push con seguimiento, los siguientes usan `git push`; `git pull --ff-only` sirve para traer cambios publicados desde otra copia. Los cambios hechos en esta misma carpeta ya aparecen directamente.

El espejo local conserva íntegro el original universitario. La copia preparada para GitHub mantiene las ramas, autores, fechas, mensajes y relaciones entre commits, retirando credenciales, claves y archivos empaquetados que podían incluirlas. Sus hashes cambian y seis firmas originales no se trasladan. La configuración actual de MariaDB y JWT se guarda en `backend/.env.local`, ignorado por Git.

Ejecución local y base de demostración: [README_LOCAL.md](./README_LOCAL.md).

## Arranque local

Instala o inicia MariaDB e importa [database/m4rket_local.sql](./database/m4rket_local.sql). La configuración se guarda en `backend/.env.local`; el ejemplo usa MariaDB en el puerto 3306.

Desde la raíz del repositorio, con Node y npm disponibles:

```powershell
npm run setup
# Configura tu MariaDB en backend/.env.local e importa el SQL.
npm start
```

`npm start` ejecuta la API (3030), el panel de trabajadores (4200) e Ionic (4201). Para una copia ya preparada, basta arrancar MariaDB y ejecutar `npm start`. Detén los procesos con Ctrl+C. La guía completa, los usuarios demo y los límites conocidos están en [README_LOCAL.md](./README_LOCAL.md).

## Memoria técnica y esquemas

La [memoria de cambios, arquitectura y datos](./docs/MEMORIA_TECNICA_M4RKET.md) resume el estado del código publicado hasta `ed89de90` (04/12/2026). Incluye tecnologías, modelo de datos, estadísticas y el flujo de diagnóstico, revisión y publicación.

También está disponible el [esquema sencillo en texto plano](./docs/ESQUEMA_M4RKET.txt). Los informes del registro siguiente conservan el detalle y la evidencia de cada etapa.

La [guía PDF de tarjetas agrupadas y revisión de ubicaciones](./docs/GUIA_TARJETAS_AGRUPADAS_Y_UBICACIONES.pdf) incluye los quince pasos propuestos para implementar las pilas de productos y el diagnóstico comprobado del panel 4200. El anexo conserva el diagnóstico previo; su corrección posterior está en el [núcleo 42](./docs/gestion-ubicaciones-20261204.md). La agrupación visual del motor se implementa en el [núcleo 46](./docs/grupos-pines-20261207.md); el PDF conserva el plan y el diagnóstico originales.

## Registro de recuperación

La recuperación se realiza por núcleos y con un commit y un push por bloque en la rama `local`. Se conservan las funcionalidades y el diseño existentes; los cambios de mayor alcance se consultan antes de aplicarlos.

### Núcleo 1 — API y base de datos (24/11/2026)

Commit: `fix(api): recuperar las peticiones existentes y el esquema local`.

- Incorporado el esquema MariaDB de 10 tablas y los datos de demostración ya preparados.
- Recuperadas las consultas estadísticas que ya utiliza la web: rankings por producto, series por fecha, consultas sin rango y filtro inclusivo del último día.
- Corregidas las ediciones de usuarios y ubicaciones que se rechazaban a sí mismas como duplicados, y el cambio de nombre de los tipos de promoción.
- Conservadas las correcciones de paginación de usuarios, relación de promociones y autoincremento de promociones de la preparación anterior.
- Corregida la sustitución de fotografías para conservar la imagen por defecto y las fotos compartidas por otros productos. El lector de imágenes rechaza rutas que salgan de la carpeta prevista.
- Conservado el comportamiento original de permisos de la API por indicación expresa del usuario: la web se utilizará internamente por trabajadores de la empresa. No se ha implantado una política nueva de roles.
- Verificación en una base y carpeta de imágenes de prueba, separadas de los datos de trabajo: **61 comprobaciones de API y 16 de imágenes superadas**. Las filas temporales se eliminan y los recuentos iniciales se conservan.

Detalle de instalación actual en [README_LOCAL.md](./README_LOCAL.md). Los bloques siguientes dejarán aquí sus cambios y pruebas.

### Núcleo 2 — Web Angular (24/11/2026)

Commit: `fix(web): recuperar el panel y los gráficos existentes`.

- Conservadas las pantallas y el diseño; conectados los entornos y el proxy a la API local.
- Recuperados los cambios de listado estadístico (se asignaba en lugar de comparar), los rankings con menos de siete resultados, las medias y las peticiones que enviaban IDs inexistentes. Los porcentajes sin periodo previo ya no muestran infinito.
- Compilación en navegador, sin prerender ni hidratación de servidor, y scripts de salida coherentes con el entorno local. El build no descarga las tipografías de Google; los estilos y fuentes solicitados por la página se conservan.
- Probados en navegador: acceso al panel, productos, promociones, ubicaciones, cuentas, filtros y gráficos de estadísticas; alta y edición de producto con foto y limpieza del dato temporal; exportaciones CSV, XLSX y apertura de PDF.
- Compilación de producción correcta con Node 20. Se mantienen los avisos de tamaño, CSS y CommonJS del proyecto existente.
- Se buscaron en todas las ramas y versiones históricas la ficha pública del dataset y su buscador: no hay una implementación funcional completa. Se conservan los archivos originales y se documenta esta limitación; no se inventan funciones nuevas.

### Núcleo 3 — Aplicación Ionic y mapa (24/11/2026)

Commit: `fix(mobile): recuperar la lista y los pines del mapa local`.

- Conectados ambos entornos de Ionic y las fotos del motor a la API local; conservados el diseño y los recursos originales del supermercado.
- Corregidos los métodos existentes de pines: conservan el estado comprado al recargar, desmarcan correctamente, eliminan solo los pines previstos y mantienen las estanterías. Los productos sin ubicación válida no interrumpen la carga del mapa.
- Corregida la recarga de fotografías compartidas tras borrar un pin. Las fotos de producto se solicitan a la API, también cuando ya no están en la caché del motor.
- La lista espera las respuestas antes de las operaciones que dependen de ellas; los favoritos no se acumulan en cada actualización y vaciar el buscador no provoca un error.
- Renovación y cierre de sesión coherentes entre almacenamiento de sesión y local, incluido el registro seguido de salir y entrar con otra cuenta.
- Desactivada la carga del chatbot externo, excluido expresamente de esta recuperación. Su código histórico se conserva.
- Verificados en navegador de escritorio a 390 × 844: acceso, registro, búsqueda, alta en lista, cantidades, marcar/desmarcar compra, persistencia tras recarga, borrado individual, solo comprados y lista completa. Lista y pines coinciden y se conservan las 41 ubicaciones.
- Verificados WebGL2 y selección de ficha tocando un pin; gestos táctiles simulados de desplazamiento y zoom y control de rotación. No equivale a una prueba en un dispositivo físico ni a una compilación nativa.
- TypeScript y compilación de producción correctos con Node 20; última regresión móvil sin errores de JavaScript. Pruebas realizadas en la base temporal, sin modificar la base de trabajo.

### Núcleo 4 — Preparación y arranque local (24/11/2026)

Commit: `chore(local): preparar el arranque npm y la guia de MariaDB`.

- Incorporados comandos raíz: `setup`, `start`, arranques individuales, builds y verificación de API. Se usa el Node/npm instalado; no se descarga Node portable ni se inicia/importa MariaDB automáticamente.
- `setup` instala las dependencias fijadas, genera configuración y JWT solo si falta el fichero y conserva la configuración ya existente. El ejemplo usa MariaDB externa en 3306.
- Builds nuevos en `dist/web/browser` y `dist/mobile`, ignorados por Git; los artefactos históricos permanecen intactos.
- Actualizadas las instrucciones de importación SQL, conexión MariaDB, usuarios/roles demo, arranque, parada y comprobación. Explicado el contenido de `.local` y que es opcional para el arranque normal; se conservan sus datos anteriores.
- Verificados setup, preservación de configuración, ambas compilaciones, arranque conjunto y parada con Node 24.15.0 instalado. El catálogo y el mapa cargan sin errores en el recorrido final; la API vuelve a superar 61 comprobaciones y 16 imágenes.
- Informe actualizado en [docs/validacion-local.md](./docs/validacion-local.md), con evidencia de API sin credenciales. No se ha hecho push; el único remoto sigue siendo el espejo local.

### Núcleo 5 — Bocetos del aspecto del motor 3D (24/11/2026)

Commit: `docs(design): añadir referencias visuales para el supermercado 3d`.

- Preparadas tres referencias visuales en [docs/bocetos-mapa](./docs/bocetos-mapa/LEEME.md): mejora sobre la captura del motor actual, maqueta 3D más detallada y ejemplo vectorial con la misma skill del escritorio del portafolio.
- Entregadas imágenes PNG y un SVG real para la referencia vectorial. Comprobadas apertura del SVG como imagen y validez XML.
- Solo bocetos: no se modifica el motor, la interfaz, sus funcionalidades ni el arranque. Las distribuciones dibujadas son ilustrativas y no constituyen una recuperación exacta de las posiciones originales.

#### Revisión de los bocetos A y C — fotos de producto (24/11/2026)

Commit: `docs(design): incorporar fotos reales a los bocetos A y C`.

Incorporadas las fotos de productos del repositorio a los marcadores y fichas de los bocetos A y C, según la aclaración del usuario. Se entregan PNG y un SVG híbrido para C, conservando los bocetos iniciales. No cambia ningún archivo de la aplicación ni del motor. Referencias en [docs/bocetos-mapa](./docs/bocetos-mapa/LEEME.md).

#### Revisión geométrica de C y vistas de A (24/11/2026)

Commit: `docs(design): corregir la maqueta vectorial y añadir vistas de A`.

Entregados C revisada, su SVG y un detalle ampliado: corregidos apoyos, penetraciones y orden de dibujo de las 112 piezas de la maqueta. Añadida una lámina conceptual de A con vista frontal, trasera y ambos laterales. Se conservan las fotos de producto y las versiones anteriores. Solo referencias visuales; no se modifica la aplicación ni su motor.

#### Mapa 3D ampliado por secciones (24/11/2026)

Commit: `docs(design): añadir boceto ampliado del mapa por secciones`.

Entregadas una vista limpia y una lámina explicativa del supermercado 3D ampliado, con siete departamentos y las zonas de cajas y acceso. Las etiquetas de sección están fuera del plano y solo pertenecen al boceto; no se incorporan al motor. Propuesta visual sin cambios de código ni de base de datos. Archivos en [docs/bocetos-mapa](./docs/bocetos-mapa/LEEME.md).

#### Estanterías abastecidas en el boceto (24/11/2026)

Commit: `docs(design): llenar las estanterias de los bocetos del mapa`.

Actualizadas las dos referencias del mapa ampliado con mercancía coherente con cada sección. Se mantienen las fotos de producto, la vista 3D y las etiquetas exteriores de la lámina explicativa. Solo imágenes de boceto: no se modifican la aplicación, el motor ni el inventario de MariaDB. Archivos en [docs/bocetos-mapa](./docs/bocetos-mapa/LEEME.md).

#### Propuestas visuales conservadas (25/11/2026)

Guardadas las vistas pendientes y las opciones de aspecto en [docs/bocetos-mapa](./docs/bocetos-mapa/LEEME.md). El usuario aplaza la mejora visual y prioriza el despliegue de la base de datos local. No hay cambios en la aplicación.

### Núcleo 6 — Despliegue de MariaDB local (25/11/2026)

Commit: `chore(database): desplegar MariaDB local y documentar la conexion`.

- Importado `database/m4rket_local.sql` en el MariaDB 10.4.32 de XAMPP, puerto 3306: 10 tablas InnoDB, 9 claves foráneas, 6 usuarios, 16 productos y 41 ubicaciones, además de promociones, listas y estadísticas demo.
- Creada la cuenta de conexión `m4rket_app` con permisos SELECT, INSERT, UPDATE y DELETE solo sobre `m4rket_local`. La API ya utiliza esa cuenta y el puerto 3306.
- Conservada la clave JWT y guardada la configuración anterior en un checkpoint local privado. Las contraseñas de MariaDB permanecen fuera del repositorio.
- Verificadas **61 peticiones de API y 16 imágenes** contra la base recién desplegada, incluidos los accesos de los tres roles y las operaciones temporales de alta, edición y borrado. Los recuentos finales coinciden con los importados.
- Actualizadas la [guía de arranque](./README_LOCAL.md) y la [validación](./docs/validacion-local.md). Para esta copia basta iniciar MySQL en XAMPP y ejecutar `npm start`; la instancia de pruebas en 3307 queda fuera del arranque.

### Núcleo 7 — Histórico original y remoto personal (25/11/2026)

Commit: `docs(git): aclarar el historico y la rama de recuperacion`.

- Comprobadas las 21 ramas del espejo original y su integridad; `main` de la copia de trabajo coincide con el original, sin incorporar la recuperación.
- Configurado `origin` con `https://github.com/martiinfiierro2/m4rket.git` y conservado el acceso al espejo como `espejo-local`. En el espejo, `personal` identifica el destino de publicación.
- Documentada la diferencia entre carpeta de trabajo, espejo y rama, y el flujo de commit y push por apartado. La publicación se prepara conservando el historial original y la recuperación en una rama aparte.
- Conservado el carácter público del repositorio por indicación expresa del usuario. La configuración actual de conexión local permanece ignorada por Git.
- Configurado Git de esta copia para usar los certificados de Windows y la cuenta `martiinfiierro2`. Comprobación de objetos Git correcta; este bloque solo modifica documentación y configuración local de Git.

### Núcleo 8 — Copia histórica preparada para publicación pública (25/11/2026)

Commit: `docs(publicacion): documentar el historico sin credenciales`.

- Preparada una copia aislada para publicar el proyecto como referencia de portafolio. El espejo y la copia de recuperación originales permanecen guardados localmente.
- Conservados los 504 commits anteriores: 492 del original y 12 de recuperación/documentación. Verificados sus autores, fechas, mensajes y relaciones entre padres, además de las 21 ramas originales y `local`. Esta nota se añade como un commit posterior.
- Retirados archivos `.env`, claves, certificados y copias empaquetadas antiguas; también ejemplos de claves en documentación y pruebas de dependencias históricas. Sustituidos los dos valores de configuración heredados y un token fijo antiguo. Las rutas retiradas figuran en [el informe](./docs/publicacion-historico.json).
- Los archivos actuales de lógica de API, Angular, Ionic y motor coinciden con los de la recuperación anterior. En su última versión solo se retiran seis archivos heredados; este commit añade documentación y reglas para ignorar esos archivos privados.
- Comprobados 22.462 objetos Git: ningún valor secreto conocido ni cabecera de clave privada restante. Las 2.056 alertas genéricas de Gitleaks se han verificado como identificadores VDOM y expresiones de código compilado; quedan cero alertas sin clasificar.
- La limpieza cambia los hashes de los commits afectados y no puede conservar sus seis firmas criptográficas originales. La referencia exacta continúa en el espejo local, sin publicar.

### Núcleo 9 — Rama de recuperación llamada local (25/11/2026)

Commit: `docs(git): usar local como rama de recuperacion`.

- La recuperación se continúa en la rama `local`, separada de `main`, con seguimiento de `origin/local`. Se publican también las 21 ramas históricas de la copia revisada.
- `local` es una rama de Git; el nombre de la carpeta donde se guardan los archivos en el ordenador es independiente. GitHub muestra los archivos directamente en cada rama, sin una carpeta contenedora `local`.
- Conservados el espejo original y una copia de respaldo de la recuperación anterior a la publicación. La copia de trabajo habitual utiliza el historial revisado, manteniendo la configuración de MariaDB, los datos y las dependencias instaladas.
- El cierre de cada apartado incluye su explicación en el README, commit y push a esta rama.

### Núcleo 10 — Proyecto directamente en Github/m4rket (26/11/2026)

Commit: `chore(local): dejar el proyecto en la raiz de m4rket`.

- Movido el repositorio completo a `Github/m4rket`, con la rama `local` y seguimiento de `origin/local`. Eliminada la subcarpeta contenedora anterior.
- Conservado el espejo original íntegro dentro de `.git/respaldo-original.git`, como archivo privado, y actualizada su referencia `espejo-local`. Reparadas las rutas de las herramientas auxiliares y del entorno MariaDB anterior.
- Actualizadas la guía, las instrucciones de clonación de la rama `local` y la ruta de importación SQL. Conservados Node/npm, dependencias, configuración privada, datos, fotos y la edición previa del usuario en el README local.
- Compilaciones de Angular e Ionic correctas con Node 24.15.0 desde la nueva raíz. Arranque conjunto mediante `npm start` comprobado: API 3030, web 4200 e Ionic 4201, con HTTP 200, proxies funcionales, catálogo de 16 productos e imagen recuperada. MariaDB responde en 3306.
- Comprobaciones de lectura; detenidos los tres procesos de aplicación al terminar. No se modifican los archivos de lógica de la aplicación.

### Núcleo 11 — Acceso de la API a MariaDB (27/11/2026)

Commit: `fix(local): recuperar la conexion de la API a MariaDB`.

- Localizado el fallo de consultas: MariaDB rechazaba la cuenta de conexión `m4rket_app`, que no existía. La API y los dos clientes estaban arrancados y sus proxies funcionaban.
- Restaurada la cuenta para localhost y 127.0.0.1, reutilizando la contraseña privada existente, con SELECT, INSERT, UPDATE y DELETE solo sobre `m4rket_local`. Conservada la configuración de la API y su JWT.
- Detectada corrupción Aria en `mysql.proxies_priv` y en el archivo de datos de `mysql.db`. Guardados respaldos privados; reparada la primera tabla y, con autorización del usuario, reconstruida la segunda. Las siete tablas internas de permisos comprobadas pasan CHECK TABLE EXTENDED y FLUSH PRIVILEGES vuelve a funcionar.
- El motor descartó cinco filas ilegibles de permisos. Se conservan los respaldos, se han verificado los permisos disponibles de las seis cuentas y se han repuesto los permisos conocidos de m4rket. No se pudo recuperar el contenido exacto de las filas descartadas.
- Verificados acceso y consulta autenticada con los tres roles, catálogo directo y a través de ambos proxies, y lectura de imagen, todos con HTTP 200. Conservados los recuentos de las diez tablas de la aplicación, incluidos 7 usuarios y 16 productos. Sin reiniciar los servicios en uso.
- Documentada la ruta real de prueba de la API y la diferencia entre las cuentas de conexión y de aplicación. La lógica y el diseño de API, web, Ionic y motor se mantienen. Evidencia en [docs/verificacion-api-20261127.json](./docs/verificacion-api-20261127.json).

### Núcleo 12 — Registro de usuarios en Ionic y enlace 4AM (27/11/2026)

Commit: `fix(mobile): recuperar la validacion del registro`.

- Reproducido el rechazo del registro en el puerto 4201: el selector podía enviar el género vacío y el formulario no mostraba el motivo del error. Seleccionar expresamente un género permitía crear la cuenta.
- Corregido el formulario existente: opción inicial explícita, valores de género coherentes con el modelo, validación antes de enviar, aviso de error y bloqueo de envíos repetidos mientras se tramita el alta. Se conserva el acceso automático a la app después del registro y el rol de usuario.
- Verificadas nueve comprobaciones de navegador a 390 × 844: campos incompletos, correo inválido, correo repetido, fallo de red y reintento, altas con ambos géneros, sesión, login posterior y envío único. Compilación de producción de Ionic correcta con Node 24.15.0; se mantienen los avisos CSS anteriores.
- Retiradas las cuentas temporales y comprobados los mismos recuentos en las diez tablas antes y después de la verificación. No se reimporta ni reinicia MariaDB.
- El enlace «4AM» pertenece a la cabecera de la web del puerto 4200 y apunta a `/corp`, sin ruta ni página de destino en la versión recuperada. No se ha localizado su implementación en el repositorio ni en el historial consultado; el usuario indica que pudo quedar solo en el servidor de la universidad. Pendiente de encontrar sus archivos originales.

### Núcleo 13 — Bocetos de app, web y administración (27/11/2026)

Commit: `docs(design): anadir bocetos de app web y administracion`.

- Preparados ocho bocetos PNG independientes en [docs/bocetos-redisenio](./docs/bocetos-redisenio/LEEME.md): mapa 3D, alternativa con acabado vectorial, lista y ficha de producto; dos secciones de la web pública; estadísticas y stock del panel de empleados.
- Aplicados criterios de diseño de Impeccable, imagegen-frontend-mobile e imagegen-frontend-web. Una identidad marfil/pino/salvia, jerarquía tipográfica más clara, fotos del catálogo y el motor tridimensional como elemento principal.
- Conservadas las referencias anteriores A y C. Las nuevas imágenes usan los bocetos del supermercado y las fotografías de producto como referencias; la distribución y las cifras del panel son ilustrativas.
- Entrega exclusivamente visual: no cambia el código, el diseño en ejecución, la lógica, los datos ni el arranque. El acabado vectorial de esta entrega es PNG; los SVG originales de C siguen disponibles por separado.
- Revisados los ocho archivos y sus enlaces en la galería. Este bloque solo incorpora imágenes y documentación; no requiere repetir compilaciones.

### Núcleo 14 — Diagnóstico fullstack y plan de mejoras (28/11/2026)

Commit: `docs(audit): diagnosticar el estado fullstack y priorizar mejoras`.

- Revisados API, MariaDB, app Ionic, motor y web Angular, conservando el código. Entregados [diagnóstico completo](./docs/diagnostico-fullstack-20261128.md) y [evidencia](./docs/diagnostico-fullstack-20261128.json), con enlaces a los ocho bocetos y a las referencias 3D anteriores.
- Comprobados catálogo directo y proxies; builds de producción correctos; 61 comprobaciones API, 16 imágenes, 12 del recorrido móvil y 13 del recorrido web sobre una base temporal independiente.
- Reproducidos errores de login móvil, precio unitario, comparativa anual, paginación de cuentas, validación y duplicados; identificados buscadores/edición incompletos y rutas ausentes. Documentados los permisos originales que el usuario decidió conservar y la exposición del hash en respuestas, sin cambiar su comportamiento.
- Tests web bloqueados por una importación de node:console; test básico de Ionic correcto; lint móvil con 10 errores y 3 avisos. Auditoría de dependencias registrada por proyecto, diferenciando avisos del árbol y explotación demostrada; no se actualizan paquetes.
- Propuesto un orden de mejoras de lógica, pruebas, interfaz y rendimiento. Los cambios de permisos, esquema, frameworks y funciones incompletas quedan sujetos a decisión antes de implementar.
- Conservados los recuentos de las diez tablas de trabajo y la configuración privada. Eliminada únicamente la base creada para las pruebas; cerrados navegador y procesos propios, restaurando el estado inicial detenido.

### Núcleo 15 — Carga de imágenes del motor 3D (30/11/2026)

Commit: `fix(motor): estabilizar la carga de texturas y el dibujo`.

- Corregida la secuencia descarga → decodificación → subida a WebGL. Las texturas se reutilizan por recurso, se descarga con la sesión vigente y se pueden reintentar errores de red o imágenes dañadas.
- Evitados los bucles de dibujo adicionales al recorrer de nuevo una malla. Al eliminarla se cancelan sus callbacks y se liberan sus recursos; una imagen tardía no la vuelve a activar. Las fotografías usan filtrado lineal y bordes sin repetición.
- Verificadas 15 pruebas Ionic, lint de los cuatro archivos implicados y build móvil de producción. En Chrome: 41 ubicaciones, diez recorridos sin nuevas descargas/subidas, quitar compras, giro, imágenes demoradas y recuperación tras una foto dañada. [Detalle y límites](./docs/motor-carga-20261130.md) · [Evidencia](./docs/motor-carga-20261130.json).
- Conservados distribución, modelos, iluminación, shaders y funciones de compra. La caché no inventa fotos ausentes; la mejora visual del supermercado y su ciclo completo de arranque/navegación siguen en bloques pendientes.
- Confirmado: el «slider» a revisar es el panel inferior arrastrable; habrá estadísticas en el panel web y en la app móvil. Sus métricas y las decisiones de diseño se concretarán antes de implementarlas. Se conservan todos los bocetos anteriores.
- Base demo de pruebas eliminada al terminar; conservados los recuentos de las diez tablas de trabajo y la configuración privada. Servicios propios detenidos, como al inicio.

### Núcleo 16 — Estructuras del motor corregidas (30/11/2026)

**Estado: commit revisado y publicado en origin/local por autorización del usuario.**

Commit: `fix(motor): corregir estructuras de carga y ciclo de vida`.

- Corregidos los cinco puntos del diagnóstico: parada y causa visible cuando falla el arranque, espera completa de la escena, reutilización de buffers, liberación al salir y selección táctil con escala correcta.
- Las cargas concurrentes de fotos/shaders se comparten; las mallas conservan instancias separadas. Los fallos no se registran como recursos cargados y las respuestas de escenas cerradas se descartan.
- Comprobadas 35 pruebas Ionic (20 nuevas), lint de motor/Home sin errores ni avisos y build de producción correcto. En Chrome: diez recorridos sin recrear los 220 buffers, salida/vuelta, cancelación, tres fallos de arranque, fotos dañadas, toque con canvas escalado y gestos sin aperturas accidentales.
- Verificadas las operaciones existentes de añadir, quitar comprados y vaciar la lista: crean/liberan sus pines y conservan las 41 ubicaciones. Mantienen distribución, modelos, cámara, luces y shaders; se conserva un bucle por malla.
- Conservados los datos de las diez tablas reales mediante comparación de huellas; eliminada la base temporal y cerrados los servicios propios. Conservada la edición previa del usuario en README_LOCAL.md.
- [Código afectado, explicación y límites](./docs/motor-estructuras-20261130.md) · [Evidencia](./docs/motor-estructuras-20261130.json). Se entrega el código y sus motivos en el chat antes de pedir autorización para commit/push.

### Núcleo 17 — Pantalla de carga minimalista con estantería (30/11/2026)

**Estado: revisada por el usuario; commit y push autorizados.**

Commit: `feat(mobile): mostrar carga real del supermercado`.

- El commit anterior del motor, `78afcc6c`, ya está publicado en `origin/local` por autorización del usuario. La publicación de esta ampliación está autorizada por el usuario.
- Implementado el [boceto aprobado de carga con estantería](./docs/bocetos-redisenio/09-app-carga-estanteria.png), a petición del usuario: «créamelo en código así lo arranco y lo pruebo». Se conservan las [notas y variantes del boceto](./docs/bocetos-redisenio/09-app-carga.md).
- Pantalla fija marfil/pino con el logo existente, dos baldas, seis productos geométricos que aparecen por columnas y «Cargando supermercado…». Animación CSS de 2,4 s; con movimiento reducido, solo opacidad. Sin porcentajes, espera artificial ni bibliotecas nuevas.
- El canvas sigue montado mientras WebGL prepara la escena. Los controles y el panel inferior permanecen cubiertos e inactivos hasta que termina la carga vigente; el error detiene la animación, conserva la causa y propone recargar.
- Correctas 19 pruebas dirigidas de MotorEstructuras, lint dirigido y compilación móvil final de producción. Verificados en navegador los estados de carga, éxito, error y movimiento reducido, en 390 × 844, 320 × 640 y 1280 × 800, con API simulada y sin acceder a la API real ni a MariaDB. Revisión independiente sin hallazgos materiales.
- [Código afectado, comprobaciones, límites y pasos de prueba](./docs/pantalla-carga-20261130.md). Para probarlo: MySQL en XAMPP, `npm start` desde la raíz y abrir `http://127.0.0.1:4201/home`; limitar la red en DevTools permite observar la carga si termina muy rápido.
- El usuario confirma «motor check» y autoriza commit/push. La verificación conjunta y la prueba física siguen aplazadas por su indicación.

### Núcleo 18 — Login móvil con cuentas registradas (30/11/2026)

Estado: revisado por el usuario; commit y push autorizados en `local`.

Commit: `fix(mobile): corregir estados y sesion del login`.

- La API ya autentica cualquier cuenta registrada mediante correo y bcrypt; no había una limitación a cuentas demo. Corregidos los defectos del formulario: errores silenciosos, espera terminada antes de la respuesta, checkbox mal inicializado y persistencia del token de una sesión anterior.
- El login recorta solo el contorno del correo, conserva la contraseña exacta, evita envíos repetidos y muestra el motivo del rechazo o del fallo de conexión. La sesión resultante utiliza la identidad devuelta por la API; se conserva el comportamiento del recuerdo del correo y el aspecto existente.
- Correctas 12 pruebas unitarias, lint dirigido, compilación de producción y 11 comprobaciones de navegador con API real y MariaDB temporal: cuatro cuentas nuevas con contraseñas propias, los tres roles móviles, errores, reintento, sesión anterior y petición lenta. La base de trabajo permanece idéntica y el entorno temporal se ha retirado.
- La corrección del formulario conserva registro, API y permisos. Posteriormente, con autorización expresa del usuario, se ha restablecido únicamente la contraseña de la cuenta local afectada y verificado su login por 4201, renovación de token y perfil autenticado, todos con HTTP 200. Conservados identidad, rol, lista y las otras cuentas. La nueva contraseña se comunicó por el chat; no se guarda en el repositorio.
- Por indicación del usuario, eliminados tras las pruebas el spec del login y los scripts/configuraciones temporales de este bloque. Se conservan los resultados de las 12 pruebas unitarias y las 11 comprobaciones de navegador.
- [Código, motivos, pruebas y pasos de uso](./docs/login-cuentas-20261130.md), [evidencia](./docs/login-cuentas-20261130.json). El usuario confirma «login check» y autoriza commit/push.

### Núcleo 19 — Optimización del drawer existente (01/12/2026)

Estado: publicado en `origin/local`, commit `c37f203d`.

Commit: `fix(mobile): optimizar drawer y sincronizacion de lista`.

- Publicados antes de este trabajo los bloques revisados de carga (`94febe5f`) y login (`07af1dcb`) en `origin/local`, por autorización expresa.
- Corregidos el arrastre desde su punto de partida, la coherencia de las tres posiciones y la adaptación al viewport. El tirador permite gesto y teclado, el contenido mantiene su scroll y se respeta movimiento reducido. La animación se puede interrumpir y solo desplaza transform.
- Canceladas peticiones obsoletas de búsqueda/ficha; favoritos deduplicados y leídos en paralelo. Reducidas las lecturas repetidas de lista; operaciones de escritura ordenadas, altas sin duplicados y actualización de cantidades, pines y contadores tras confirmar el servidor. Errores visibles y reintento.
- Liberados gesto, listeners, peticiones, frame y gráfico al cerrar/destruir. Corregidos stock cero, precio por kilo y búsqueda de nombres con símbolos como «Chocolate puro 92%». Retirada la salida animada que dejaba buscador y ficha superpuestos.
- Correctas 28 pruebas unitarias temporales, 13 comprobaciones de navegador con API y base temporal, lint dirigido y compilación de producción. Conservadas las diez tablas de trabajo; eliminados los archivos temporales de prueba y su base, y restaurado el estado de MariaDB. No se han instalado dependencias.
- [Archivos, código, motivos, comprobaciones y límites](./docs/drawer-20261201.md) · [Evidencia](./docs/drawer-20261201.json). Se conserva la edición previa del usuario en README_LOCAL.md.

### Núcleo 20 — Home: lista, temporizador y cierre de sesión (01/12/2026)

Estado: implementado y comprobado en `local`; commit y push autorizados por el usuario el 02/12/2026. Prueba en teléfono físico pendiente.

- Publicado el commit del drawer `c37f203d` en `origin/local`, por autorización expresa antes de empezar esta optimización.
- Retirada la carga auxiliar de lista/fichas de Home al entrar. El drawer sincroniza también su lista y los contadores de Home; el arranque realiza las dos lecturas necesarias del drawer y del motor. Los métodos antiguos se conservan.
- Temporizador ligado a la vista activa, con pausas excluidas, parada idempotente y envíos pendientes ordenados. Inicialización compartida y suscripciones de plataforma liberadas al destruir la pantalla.
- El servicio de estadísticas devuelve una promesa real y limita la espera a cinco segundos. Cierre de sesión sin espera artificial, protegido ante doble clic y con limpieza de credenciales incluso si el envío falla. Se conservan interfaz y datos enviados.
- Correctas 22 pruebas unitarias temporales, 11 comprobaciones de navegador con API/base temporal, tipos, lint dirigido y compilación de producción. Archivos de prueba eliminados, base temporal retirada y datos reales conservados. No se han instalado dependencias.
- [Código, archivos, motivos, límites y pasos para probar](./docs/home-20261201.md) · [Evidencia](./docs/home-20261201.json). La publicación de este bloque está autorizada; la prueba en teléfono físico continúa pendiente.

### Núcleo 21 — Marco móvil y canvas adaptable (02/12/2026)

Estado: revisado por el usuario; commit y push autorizados el 02/12/2026.

- App centrada en ordenador con un máximo de 430 px; ancho completo en dispositivos táctiles. Drawer, controles y carga quedan contenidos en ese marco, respetando la interfaz existente.
- Canvas adaptado al área disponible entre las acciones y el drawer, con resolución limitada a densidad 2. Observador y listener liberados al cerrar la escena.
- Retirado el encuadre automático de la primera versión de este bloque. Malla.ts, TMotorTAG.ts y TRecursoMalla.ts restaurados al commit base; eliminado encuadre.ts. Se conservan posición/orientación de cámara, proyección, pivote de giro, zoom y desplazamiento anteriores.
- Verificación actual: 19 pruebas existentes del motor, 15 comprobaciones de navegador, lint dirigido y compilación de producción correctos. Datos de API simulados, sin conexión de la prueba a MariaDB. Script temporal eliminado y servicios del usuario conservados. No se han instalado dependencias.
- [Archivos, código final, motivos, capturas y pasos para probar](./docs/encuadre-20261202.md) · [Evidencia vigente](./docs/encuadre-20261202.json). La prueba física y la publicación quedan pendientes.

### Núcleo 22 — Cámara estable, giro central y cálculo de muebles (02/12/2026)

Estado: revisado por el usuario; commit y push autorizados el 02/12/2026.

- Medido con Playwright CLI: en 390 × 844, el ancho visible pasa de 78,5 % a 86,6 % del área del mapa y el alto de 24,0 % a 44,9 %. Corregido el centro inicial, antes 64,4 px por encima del centro del área.
- Cámara calculada para toda la órbita y los pines reales, con inclinación de 35° y campo de visión de 45°. El giro mantiene cámara y proyección estables; el zoom/desplazamiento manuales se conservan.
- Separadas las matrices locales y mundiales de los muebles, corregidas las actualizaciones repetidas y la herencia del padre al crear pines. Comparados los 51 modelos iniciales: posición, giro, escala y matriz mundial conservados. La distribución original no se cambia.
- Correctas 32 pruebas unitarias y 19 comprobaciones por Playwright CLI, incluida una secuencia de 46 giros, alta de pin, tamaños y selección táctil. Lint y compilación correctos. API simulada, sin conexión de la prueba a MariaDB; archivos temporales eliminados y servicios del usuario conservados. Sin dependencias nuevas.
- [Código, motivos, medidas, vistas y pasos para probar](./docs/motor-ux-20261202.md) · [Evidencia](./docs/motor-ux-20261202.json). El estado actual de la cámara es el de este núcleo; el núcleo 21 documenta el estado previo.

### Núcleo 23 — Mobiliario 3D y texturas aprobados (02/12/2026)

Estado: sustitución revisada; commit y push autorizados por el usuario.

- Sustituidos los nueve OBJ activos por los modelos aprobados: estanterías, mueble doble, armario, frutero, frigorífico, mostrador, pantalla, puerta y suelo. Incluyen baldas, huecos, cantos biselados, normales y UV.
- Añadidos dos PNG originales de 512 × 512 y dos MTL con rutas relativas. El atlas aporta marfil, salvia, verde y madera; el suelo usa baldosa cálida. No se añaden alimentos ni decoración.
- El motor no interpreta los MTL: las 50 instancias de muebles usan mobiliario-atlas.png y el suelo usa suelo-baldosa.png. Malla.ts reconoce ambos como recursos locales, orienta correctamente los PNG y restablece el estado de subida de WebGL. El suelo repite la textura; el atlas conserva sus franjas de color sin mezclarlas mediante mipmaps.
- Conservadas las 41 ubicaciones, las 51 transformaciones de muebles, los pines/fotografías de productos, el cálculo de cámara, giro, zoom, distribución y shaders existentes. Los nuevos muebles respetan sus orígenes y límites; el suelo añade un canto de 0,24 unidades locales hacia abajo y la puerta usa un marco más fino con su orientación original.
- Los nueve modelos suman 4.076 triángulos; la escena de 51 objetos suma 30.908, antes de añadir pines. Comprobada su lectura con webgl-obj-loader, el mismo importador de la aplicación, y los límites de índices Uint16.
- Comprobados build móvil de producción, 28 pruebas existentes de mallas/estructuras y carga real por Playwright CLI en 390 × 844 y 1280 × 900. Cargan los 51 objetos y los dos PNG (una descarga por textura), con 41 ubicaciones, transformaciones originales idénticas y sin errores de JavaScript, recursos o WebGL en los cuatro giros probados. Verificado además un pin con foto de producto, sin invertirla ni cambiar sus bordes. API simulada: sin conectar la prueba a MariaDB. No se han añadido archivos de prueba al proyecto.
- Los renders aprobados usaban luz y sombras de un visor independiente; este bloque conserva la iluminación y los shaders del motor, por lo que su acabado no es idéntico.
- No se instalan dependencias ni se cambia la API o la base de datos. Se conserva la edición previa del usuario en README_LOCAL.md.

### Núcleo 24 — Color e iluminación del supermercado (02/12/2026)

Estado: revisado por el usuario; commit y push autorizados.

- Publicado primero el núcleo 23 en origin/local, commit `0aee1027`, por petición expresa del usuario.
- Corregida la matriz de normales: se transforma con la inversa transpuesta del modelo y se envía al shader. La luz y las normales se calculan en el mismo espacio mundial; se conservan la cámara, la proyección, el pivote, la distribución y la geometría aprobados.
- Sustituida la iluminación provisional por ambiente hemisférico, luz principal cálida y relleno suave calibrados con el visor de referencia. Se calcula en color lineal, se aplica ACES con exposición 1,02 y se vuelve a sRGB para mostrar el resultado. La madera y el salvia conservan sus matices sin oscurecer toda la textura ni saturar los blancos.
- Los PNG originales se conservan. El atlas usa mipmaps limitados a dos niveles para evitar mezclar casillas y filtrado anisotrópico hasta 4× cuando está disponible; el suelo mantiene la repetición. Las fotos de producto se muestran con sus colores originales, sin aplicarles la iluminación del mobiliario.
- Comparados render y motor con la misma cámara y proyección. En siete muestras planas de suelo, la diferencia media absoluta por canal respecto a la referencia pasa de 40,38 a 1,24 sobre 255. Es una medición de ese suelo, no una equivalencia visual global. El usuario ha excluido expresamente las sombras proyectadas en este bloque.
- Comprobados build móvil de producción, lint, 28 pruebas existentes y los cuatro giros por Playwright CLI, sin errores de WebGL ni recursos. Verificados mipmaps del atlas, foto sin tintar y selección táctil real del pin con ID 1. API simulada: sin conectar la prueba a MariaDB. No se han instalado dependencias ni añadido tests al proyecto; los scripts temporales de comprobación se eliminan al terminar.
- La adaptación de ACES procede de Three.js 0.163.0, ya presente como dependencia; se conserva su [licencia MIT](./docs/licencias/three-aces.txt). [Evidencia](./docs/motor-iluminacion-20261202.json) · [Antes](./docs/bocetos-mapa/iluminacion-antes.png) · [Después](./docs/bocetos-mapa/iluminacion-despues.png) · [Referencia con el mismo encuadre](./docs/bocetos-mapa/iluminacion-referencia.png).

### Núcleo 25 — Giro directo del supermercado (02/12/2026)

Estado: giro aprobado por el usuario; retirada de barra y publicación autorizadas.

- Publicado primero el núcleo 24 de iluminación en origin/local, commit `4691677c`, por autorización expresa. Las luces, los materiales y los OBJ aprobados se conservan.
- Un dedo o botón izquierdo del ratón: arrastre horizontal para girar 360° sin bloqueo y vertical para inclinar entre 25° y 70°. Se conserva la vista inicial de 35° y no se permite pasar debajo del suelo ni volcar el mapa. Sin inercia ni animaciones añadidas: el mapa sigue el gesto.
- Dos dedos: pellizco para zoom y desplazamiento conjunto para mover el mapa. Se usa una referencia inicial del pellizco para que el zoom no derive al desplazar dos dedos a la vez en sus límites. Rueda del ratón para zoom y botón derecho para desplazar.
- Tras probar y aprobar el giro directo, el usuario autoriza retirar la barra. Eliminados el input, su ViewChild, los accesos que lo mostraban/ocultaban, su manejador y los estilos del range. El giro queda en el propio supermercado; se conserva el resto del drawer. El gesto permite vueltas continuas y normaliza los ángulos equivalentes.
- MotorComponent sustituye los listeners táctiles separados por Pointer Events para ratón, pantalla táctil y lápiz, con captura del puntero, umbral de 6 px antes de girar, cancelación y liberación al salir. El toque corto sigue seleccionando productos; arrastrar y pellizcar no abren fichas. El paso de dos dedos a uno conserva el punto de partida.
- TMotorTAG conserva por separado giro e inclinación. El encuadre se calcula una vez por tamaño para toda la órbita y los límites verticales, con extremos angulares analíticos y la envolvente de alturas/radios. Cambiar la inclinación mantiene fija la distancia y conserva el centro; no recalcula la geometría en cada movimiento. Un cambio de tamaño conserva el ángulo elegido. En 390 × 434 de canvas la distancia pasa de 58,12 a 58,78 para reservar el nuevo rango; en formatos muy bajos se necesita más margen.
- Comprobados build móvil de producción, lint y 28 pruebas existentes. Playwright CLI: 27 comprobaciones de interacción previas a retirar la barra, eventos táctiles nativos emulados mediante CDP, ratón, selección de un pin a 70°, cancelación, cambio de tamaño y reconstrucción sin listeners duplicados. Comprobadas 1.800 combinaciones de tamaño, giro e inclinación con los vértices reales y la reserva de pines: sin recortes dentro del margen de encuadre, con zoom y desplazamiento iniciales. API simulada; sin acceder a MariaDB. No se han instalado dependencias ni añadido tests al proyecto; scripts temporales de prueba eliminados al terminar.
- [Evidencia](./docs/motor-giro-20261202.json) · [Vista inicial](./docs/bocetos-mapa/giro-inicial.png) · [Inclinación de 25°](./docs/bocetos-mapa/giro-25.png) · [Inclinación de 70°](./docs/bocetos-mapa/giro-70.png). Prueba en teléfono físico pendiente del usuario.

- Retirada de barra: compilación de producción y lint correctos. En navegador: barra ausente, giro directo activo, tres posiciones del drawer operativas, 41 ubicaciones y ningún error de JavaScript o WebGL, con API simulada. [Estado final sin barra](./docs/bocetos-mapa/giro-sin-barra.png). El boceto de rediseño de la interfaz se prepara por separado en el chat y no se aplica a la app.

### Núcleo 26 — Disposición de la app con los estilos existentes (02/12/2026)

Estado: disposición aprobada y publicada en origin/local, commit `93745de8`.

- Aplicada la disposición de los bocetos manteniendo los componentes actuales. Cabecera con menú y contador originales más la marca ya existente; buscador y cierre de sesión fuera del drawer, en la parte superior. El menú se coloca por encima del buscador para conservar el acceso a sus acciones.
- El panel inferior arranca recogido y conserva las tres posiciones. Su posición superior respeta el buscador y su altura coincide con el área visible, de modo que el último producto se puede alcanzar mediante scroll. Se recalculan sus límites al cambiar el tamaño de pantalla, el viewport visible o la altura del buscador; el observador se libera al destruir el componente.
- Se conservan favoritos, resultados y fichas existentes, así como sus operaciones. No se añaden pestañas ni una lista nueva que requiera consultas adicionales. El contenido de las tarjetas se reparte en columnas para evitar que cantidades y texto se superpongan; las imágenes conservan su tratamiento original dentro del espacio disponible.
- Vista inicial del supermercado a 60° y zoom 0,7 mediante los controles ya existentes: una vista más cercana que permite explorar el perímetro desplazando el mapa. No se cambian geometría, materiales, iluminación, cálculo de órbita, límites ni gestos. En 390 × 844, el canvas pasa de 434 a 526 px de alto y la altura proyectada del mercado de 193 a 378 px. Parte del perímetro queda fuera de la vista inicial por el acercamiento.
- Conservados colores, tipografías, tamaños de texto, bordes y sombras. Comparadas siete propiedades visuales en ocho controles antes y después: coinciden. Las reglas SCSS nuevas afectan a posición, dimensiones, capas, reparto y ajuste del contenido. Se conserva el modo oscuro.
- Correctos build móvil de producción, lint, 28 pruebas existentes y 23 comprobaciones de navegador con API simulada: panel, búsqueda, fichas, cantidades, menú, enlace al cierre de sesión, scroll con nombres largos, giro y cuatro tamaños entre 320 × 640 y 1280 × 900. Sin errores de JavaScript o WebGL ni acceso de las pruebas a MariaDB. Scripts temporales eliminados al terminar; sin dependencias nuevas. Se conserva la edición previa del usuario en README_LOCAL.md.
- [Evidencia y comparación visual](./docs/disposicion-app-20261202.json) · [Disposición inicial](./docs/bocetos-redisenio/10-disposicion-actual.png) · [Panel desplegado](./docs/bocetos-redisenio/11-panel-actual.png). Las capturas usan datos simulados. La prueba en el teléfono del usuario queda pendiente.

### Núcleo 27 — Acabado visual y supermercado de tamaño estable (02/12/2026)

Estado: aspecto aprobado y publicado en origin/local, commit `b11102d9`. Publicado primero el núcleo 26 aprobado, commit `93745de8`.

- Aplicado el aspecto del boceto principal a la vista móvil existente: marfil, pino y salvia; cabecera, cesta, buscador, panel, productos y ficha coherentes, en una única apariencia clara. Conservados los contenidos y las acciones existentes, con fotografías originales de producto.
- Cámara inicial de 45° y zoom 0,62 para una vista más oblicua y cercana. El drawer se superpone al supermercado: moverlo ya no reduce el canvas ni recalcula su cámara. En 390 × 844 conserva 390 × 504 px y matrices idénticas en las tres posiciones y durante el arrastre. Un cambio real de viewport sigue ajustando el encuadre.
- Precios en formato español, estados de búsqueda de espera/vacío/error, botones accesibles por teclado y controles de 44 px. En pantallas menores de 360 px las cantidades pasan debajo del producto para conservar la legibilidad. Sin añadir estadísticas, pestañas ni peticiones.
- Correctos build móvil de producción, lint, 28 pruebas existentes, 25 comprobaciones de navegador y 7 de gestos/selección táctil emulada. Revisados cuatro tamaños, nombres largos, contraste y apariencia clara incluso con la preferencia oscura del sistema. Conservadas las 41 ubicaciones y los 51 modelos, sin errores de JavaScript o WebGL. API simulada: sin conectar las pruebas a MariaDB. Sin dependencias nuevas; scripts temporales de prueba eliminados al terminar.
- Conservados mobiliario, texturas, luces, shaders y lógica de las operaciones; se cambia el fondo de WebGL a transparente para integrarlo con la paleta. Se conserva la edición previa del usuario en README_LOCAL.md. La prueba en un teléfono físico queda pendiente.
- [Código, archivos y motivos](./docs/visual-app-20261202.md) · [Evidencia](./docs/visual-app-20261202.json) · [Boceto principal](./docs/bocetos-redisenio/12-boceto-principal.png) · [Vista aplicada](./docs/bocetos-redisenio/13-visual-inicial.png) · [Panel](./docs/bocetos-redisenio/14-visual-panel.png) · [Ficha](./docs/bocetos-redisenio/15-visual-detalle.png).

### Núcleo 28 — Máscara verde de productos comprados (02/12/2026)

Estado: marcado de comprados aprobado y publicado en origin/local, commit `4a6c5c2f`. Publicado primero el aspecto aprobado, commit `b11102d9`.

- Los pines comprados del supermercado llevan una máscara verde #429c62 al 55 % sobre todo el recuadro, incluido el fondo blanco. Las transparencias del PNG se componen sobre blanco antes de teñirlas. Se añade un contorno verde pino y una insignia de verificación blanca para distinguir los comprados por color y forma. Desmarcar recupera los colores y la transparencia originales; los productos ya comprados recuperan la máscara al cargar la lista.
- TNodo propaga su estado existente a la malla, Malla lo envía al shader y fragmentShader dibuja el filtro, el contorno y la marca solo en las fotografías compradas. No se sustituyen imágenes ni se añaden descargas, objetos o pases de dibujo.
- Conservados la cámara, el tamaño del supermercado al mover el drawer, el mobiliario, las luces, los gestos, la selección y la apariencia clara. El estado visual cambia después de la escritura existente: un fallo del servidor no muestra una compra que no se ha guardado.
- Correctos build móvil de producción, lint, 28 pruebas existentes y 17 comprobaciones de navegador con API simulada, sin acceder a MariaDB. Comprobados color real, cobertura del fondo blanco y transparente, restauración del alfa al desmarcar, recarga, dos estados independientes, fallo de servidor y toque táctil emulado. El refuerzo visual cambia solo el shader; se repiten build y 17 comprobaciones de navegador. No se recrean texturas ni buffers; cámara y canvas se conservan. Scripts temporales eliminados al terminar, sin tests nuevos ni dependencias.
- [Código y motivos](./docs/motor-comprados-20261202.md) · [Evidencia](./docs/motor-comprados-20261202.json) · [Antes](./docs/bocetos-mapa/comprados-antes.png) · [Después](./docs/bocetos-mapa/comprados-verde.png) · [Detalle](./docs/bocetos-mapa/comprados-detalle.png). Prueba en teléfono físico pendiente del usuario.

- La revisión de la orientación de las imágenes queda a cargo del usuario, por indicación expresa. No se aplica ninguna corrección de orientación en este bloque.

### Núcleo 29 — Documentación de la estructura móvil y enlaces (03/12/2026)

Estado: documentación aprobada y publicada en origin/local, commit `c38c5b68`. La reorganización del código ya está incorporada en `fba87324`, junto con los cambios posteriores del usuario en la lista.

- Documentadas las responsabilidades de `core`, `features/auth`, `features/supermercado`, su motor separado en escena/entidades/renderizado/recursos y los layouts de `shared`. Añadidos el árbol resumido al README y el mapa completo de los 54 archivos reubicados a la guía.
- Documentada la unificación de los entornos duplicados y la conservación de los estilos estándar de Ionic y las rutas de imágenes, modelos, texturas y shaders.
- Corregidos 19 enlaces al código en cinco documentos históricos y ajustadas tres referencias a líneas. Las URL públicas de la app y de la API no cambian.
- Registrados los cambios posteriores del usuario: vista de la lista de compra y estado «Pendiente/Comprado» desde cada fila. Se conservan favoritos, métodos existentes, orientación y comportamiento actual; este bloque no modifica código ni datos.
- Comprobadas las rutas de los enlaces y la conservación de `src` y `README_LOCAL.md`. La guía distingue las pruebas del 02/12, la revisión del código actual del 03/12 y las cuestiones que siguen pendientes, incluida la configuración antigua del motor y el caso de error de ficha tras guardar una compra.
- [Estructura y mapa de archivos](./docs/estructura-src-movil-20261203.md) · [Verificación documental](./docs/estructura-src-movil-20261203.json).

### Núcleo 30 — Pendientes primero y comprados identificados en la lista (03/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local`.

- La lista del drawer muestra primero los pendientes y al final los comprados, conservando el orden de la API dentro de cada grupo. Se ordena solo productosLista después de aplicar los estados; no cambia el orden persistido ni se añaden peticiones.
- Los comprados llevan fondo verde suave y nombre tachado, sin tick junto a «Comprado». Foto y precio se mantienen legibles; conservan ficha, cantidades, eliminación y desmarcado. Las etiquetas accesibles indican la acción y el estado del botón.
- Corregido el cambio de tamaño al marcar: retirados los márgenes extra y el icono, igualadas las dimensiones de ambos botones de estado y reservado el borde de la última fila. Cada producto mantiene su anchura y altura al marcar/desmarcar.
- Al marcar se actualiza la agrupación tras confirmar el servidor; al desmarcar se recuperan posición y aspecto de pendiente. Búsqueda, favoritos, métodos restantes, motor y orientación permanecen intactos.
- Correctos build móvil de producción, lint y 35 comprobaciones de navegador con API simulada. Revisados cuatro tamaños de 320 px a escritorio, igualdad de medidas antes y después de marcar/desmarcar (incluida la última fila), scroll, recarga y fallo de escritura sin estado visual falso. Sin errores de JavaScript o recursos, dependencias nuevas ni tests permanentes. Sin acceder a MariaDB; guiones y previsualización temporales retirados al terminar.
- [Código exacto y motivos](./docs/lista-compra-comprados-20261203.md) · [Evidencia](./docs/lista-compra-comprados-20261203.json) · [Vista aplicada](./docs/bocetos-redisenio/20-lista-comprados.png) · [Vista de 320 px](./docs/bocetos-redisenio/21-lista-comprados-320.png). Prueba en teléfono físico pendiente.

### Núcleo 31 — Entrada y selección del buscador móvil (03/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local`.

- Al tocar el buscador se oculta inmediatamente la compra y aparece la búsqueda. Sin texto muestra una indicación para escribir; no se consulta una cadena vacía ni se anuncia un resultado vacío antes de buscar.
- Enlazado el campo a la variable existente: seleccionar un producto limpia el texto, cancela la búsqueda y libera el foco para cerrar el teclado. «Cancelar» recupera la lista; borrar manualmente mantiene el buscador abierto.
- Ignorados los eventos con debounce que llegan tras seleccionar o cancelar, para que no reaparezcan el texto o los resultados antiguos. Se conservan las operaciones de producto, los estilos y las medidas de las filas, los comprados al final, favoritos y el motor.
- Cambiados solo el HTML y el TypeScript del drawer. Build móvil y lint correctos; 27 comprobaciones de navegador con API simulada en cuatro tamaños, sin errores JavaScript ni recursos fallidos. Sin acceder a MariaDB, dependencias nuevas ni tests permanentes. Prueba del teclado en teléfono físico pendiente.
- [Código exacto y motivos](./docs/buscador-movil-20261203.md) · [Evidencia](./docs/buscador-movil-20261203.json) · [Buscador vacío](./docs/bocetos-redisenio/22-buscador-vacio.png) · [Selección con el campo limpio](./docs/bocetos-redisenio/24-buscador-seleccion.png).

### Núcleo 32 — Recuperación de favoritos en el buscador (03/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local`.

- Al abrir el buscador sin texto aparecen «Búsquedas favoritas»; al escribir se sustituyen por resultados y al borrar reaparecen. «Cancelar» recupera la lista de compra.
- Reutilizados los favoritos conservados: hasta cinco productos más buscados por el usuario en los últimos 30 días. Se conserva la carga existente y no se añaden consultas al abrir el buscador.
- Favoritos y resultados usan las mismas filas y acciones: ficha, foto, precio, añadir, cantidades y eliminar de la compra. El aviso sin historial se muestra en el buscador y deja de aparecer en la lista de compra.
- Cambiada solo la plantilla HTML del drawer. TypeScript y estilos intactos respecto al bloque anterior. Build móvil y 29 comprobaciones de navegador correctos, con API simulada y cuatro tamaños, sin errores JavaScript ni recursos fallidos. Sin acceder a MariaDB, dependencias nuevas ni tests permanentes.
- [Código exacto y motivos](./docs/favoritos-buscador-20261203.md) · [Evidencia](./docs/favoritos-buscador-20261203.json) · [Favoritos recuperados](./docs/bocetos-redisenio/25-favoritos-buscador.png).

### Núcleo 33 — Acceso y registro coherentes; salida al final del menú (03/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local`.

- Movido «Cerrar sesión» al final del menú hamburguesa, con separación y rojo sutil. Reutiliza el método existente: guarda el tiempo, limpia ambas sesiones y vuelve al acceso. El buscador ocupa el ancho liberado.
- Login y registro usan marfil, pino y salvia, con logotipo y fotografía originales. Etiquetas visibles, foco, errores y estados de espera; formularios desplazables y controles de 50 px. Una única apariencia clara.
- Conservados los TypeScript de autenticación, las validaciones, campos, opciones, rol usuario y peticiones. El registro distribuye nombre y apellido en dos columnas desde 360 px y los apila por debajo.
- Añadido features/auth/styles/_auth-form.scss como parcial compartido. El drawer solo pierde la referencia y los estilos del antiguo botón; conserva sus métodos, superficie y estructura aprobadas. Motor, cámara, favoritos y lista intactos.
- Build móvil y lint correctos; 55 comprobaciones de Chrome con API simulada, cinco tamaños incluido un viewport bajo, contraste, errores, registro, login y salida. Sin errores JavaScript ni recursos fallidos; sin crear cuentas reales ni acceder a MariaDB. Sin dependencias ni tests permanentes.
- [Código exacto, archivos y motivos](./docs/acceso-registro-menu-20261203.md) · [Evidencia](./docs/acceso-registro-menu-20261203.json) · [Login](./docs/bocetos-redisenio/28-login-actualizado.png) · [Registro](./docs/bocetos-redisenio/29-registro-actualizado.png) · [Menú](./docs/bocetos-redisenio/30-menu-salida.png). Prueba en teléfono físico pendiente.

### Núcleo 34 — Estadísticas completas del panel web (03/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local`.

- Añadido GET /api/estadisticas con los contadores existentes, sin cambiar el contrato de /api/contadores. Totales, usuarios, tiempos, rankings y zonas usan la misma instantánea de MariaDB.
- Corregidos periodos inclusivos y comparación anterior de igual duración, tendencias sin base, medias ponderadas, fechas visibles y series diarias con ceros. Filtros de 7/30/365 días y fechas personalizadas hasta 366 días.
- Añadidos gráfico/tabla diaria, ranking por acción, lectura de todos los tipos de evento existentes y zonas de interés según ubicaciones vigentes. Las marcas de compra son declaraciones y las zonas no representan visitas físicas.
- Canceladas peticiones anteriores y liberados gráfico y observador al salir. Estados de espera, error/reintento y vacío; fuentes y significado de datos explicados. Sin captura móvil nueva ni alteración de la base real.
- Build web correcto, 94 comprobaciones de API sobre MariaDB aislada y 38 de navegador sobre el recorrido completo. Sin dependencias nuevas ni tests permanentes.
- [TXT sencillo: indicadores y fórmulas](./ESTADISTICAS_WEB.txt) · [Archivos y explicación técnica](./docs/estadisticas-web-20261203.md) · [Evidencia](./docs/estadisticas-web-20261203.json) · [Panel](./docs/bocetos-redisenio/32-estadisticas-web.png).

### Núcleo 35 — Estilo privado coherente con la app (03/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local`.

- Panel posterior al acceso en marfil, pino y salvia: navegación, tablas de stock/promociones/ubicaciones/cuentas y formularios. Logo original, foco visible, controles cómodos y salida en rojo suave; apariencia clara.
- Tema compartido limitado a admin-shell y un archivo específico para formularios. Menú compacto conservado y navegación horizontal en pantallas estrechas. Se mantienen campos, pasos, acciones y roles.
- Landing, dataset público, login web, app móvil y motor intactos. Comparados aspecto y contenido de la página pública antes y después; revisados el panel y los formularios hasta 320 px sin desbordamientos.
- [Código y motivos](./docs/estadisticas-web-20261203.md) · [Stock](./docs/bocetos-redisenio/33-panel-stock.png) · [Formulario](./docs/bocetos-redisenio/34-panel-formulario.png) · [Vista estrecha](./docs/bocetos-redisenio/35-estadisticas-web-390.png).

### Núcleo 36 — Recuperación del acceso local (03/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local`.

- El login devolvía 400/errorLogin por ER_DBACCESS_DENIED_ERROR: mysql.db tenía de nuevo corrupción Aria (checksum), y m4rket_app no podía abrir m4rket_local. La cuenta superadmin y su contraseña demo eran correctas.
- Guardado un respaldo privado de los archivos de permisos y de las seis cuentas. Ensayada la reparación sobre una copia y repetido el procedimiento autorizado. Descartadas dos filas ilegibles; su contenido exacto no pudo recuperarse. Repuestos los permisos conocidos SELECT/INSERT/UPDATE/DELETE sobre m4rket_local para m4rket_app en localhost y 127.0.0.1.
- Siete tablas de permisos pasan CHECK TABLE EXTENDED y FLUSH PRIVILEGES. Las diez tablas de la aplicación conservan sus datos completos, comprobados por huella y recuento: 8 usuarios, 16 productos y 441 contadores, entre otros. Conservadas las seis cuentas del servidor, sus credenciales y la configuración privada. Sin cambios en el código de login ni reinicio de los servicios.
- Verificados los tres roles por API 3030 y ambos proxies 4200/4201, todos con HTTP 200; token, perfil y estadísticas también responden 200. Una contraseña incorrecta sigue siendo rechazada con 400. Formulario real de superadmin comprobado con Playwright CLI: entra en productos, accede a estadísticas y ve la gestión de cuentas. Sin tests permanentes ni dependencias nuevas.
- Incidencia recurrente: la causa de la corrupción física de Aria no se ha determinado. [Evidencia sin credenciales](./docs/verificacion-login-20261203.json).

### Núcleo 37 — Prueba visual de productos en los lineales (04/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

- Rellenados los 41 muebles con 1851 figuras de cajas, latas, botellas, bricks y fruta. Envases genéricos: no representan inventario ni sustituyen las fotos/pines de la lista.
- Un solo OBJ agrupado y un atlas local de 512 × 512: una malla y una llamada de dibujo adicionales. 26168 triángulos añadidos; 53692 vértices, dentro del límite de 16 bits. Generador reproducible desde las transformaciones actuales de los muebles, sin dependencias nuevas.
- Conservados cámara, muebles, iluminación, selección y operaciones. Se puede desactivar con MOSTRAR_PRODUCTOS_LINEALES = false. Un fallo del OBJ opcional deja el supermercado operativo sin relleno. Recursos liberados al salir y recreados sin duplicados al volver.
- Build móvil, lint dirigido y 24 comprobaciones de navegador correctos; cámara y matrices de los muebles idénticas antes/después. Giro medido con relleno visible/oculto: medianas de unos 6,9–7 ms en este ordenador, sin caída apreciable. Teléfono físico pendiente; más geometría y unos 3.10 MiB adicionales estimados para buffers/textura.
- Todas las escrituras de API bloqueadas durante las pruebas. Sin cambios en la base de datos, tests permanentes o publicación. [Código y explicación](./docs/relleno-lineales-20261204.md) · [Evidencia](./docs/relleno-lineales-20261204.json) · [Principal](./docs/bocetos-redisenio/36-lineales-rellenos.png) · [Opuesta](./docs/bocetos-redisenio/37-lineales-rellenos-detras.png) · [Detalle](./docs/bocetos-redisenio/38-lineales-rellenos-detalle.png).

### Núcleo 38 — Muebles y fotos mayores; frigoríficos hacia dentro (04/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

- Aumentados altura y profundidad de los 41 muebles un 15 %, conservando longitud, centros y orden de las ubicaciones. Los cuatro frigoríficos giran -90° hacia el centro; sin solapes entre muebles.
- Fotografías un 25 % mayores, conservando proporción, orientación y posición horizontal. Compensado el escalado no uniforme del padre y su giro con una matriz local; elevadas las fotos para dejar libre la balda. Reserva de encuadre y dibujo comparten esa misma transformación.
- Regenerado el relleno con sus nuevas dimensiones y orientación, manteniendo 1851 figuras y 26168 triángulos. No se añaden mallas, materiales o dependencias. Se conservan cámara, zoom, límites de giro, texturas y operaciones.
- Build móvil, lint y 41 comprobaciones correctos: fotos reales y transformaciones de las 41 ubicaciones, selección al tocar, giros, drawer y cuatro tamaños. Escrituras de API bloqueadas; sin cambios de datos o tests permanentes. Prueba en teléfono físico pendiente.
- [Código y explicación](./docs/proporciones-motor-20261204.md) · [Evidencia](./docs/proporciones-motor-20261204.json) · [Principal](./docs/bocetos-redisenio/39-muebles-fotos-ampliados.png) · [Vista opuesta](./docs/bocetos-redisenio/40-frigorificos-interior-detras.png) · [Detalle](./docs/bocetos-redisenio/41-muebles-fotos-detalle.png).

### Núcleo 39 — Vista inicial frontal y zoom hacia el ratón (04/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

- Vista inicial según la referencia: giro 0°, inclinación 25° y zoom 0.58. Se conservan el encuadre adaptable, los muebles y las fotos ampliados, el relleno y los frigoríficos hacia el interior.
- La rueda ancla el punto bajo el cursor compensando el centro de proyección. Coordenadas relativas al canvas real; mismo cálculo para dibujo y selección por color. Se mantienen paso, límites y comportamiento del pellizco. Sin mallas, polígonos, texturas o dependencias adicionales.
- Estado de desplazamiento propio de cada escena: salir y entrar recupera la vista inicial. Conservados la transformación de las fotos y el cargador de texturas de los bloques anteriores.
- Build móvil, lint y 22 comprobaciones correctos: distintas alturas, giros, tamaños, rueda real, límites, pellizco, reentrada y selección después del zoom. Deriva máxima observada 0.017 píxeles CSS en este ordenador. Prueba física en teléfono/trackpad pendiente; escrituras de API bloqueadas y sin tests permanentes.
- [Código y explicación](./docs/vista-zoom-cursor-20261204.md) · [Evidencia](./docs/vista-zoom-cursor-20261204.json) · [Vista inicial](./docs/bocetos-redisenio/42-vista-inicial-frontal.png) · [Zoom](./docs/bocetos-redisenio/43-zoom-hacia-cursor.png).

### Núcleo 40 — Alimentos mayores y recorrido de navegación (04/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

- Envases un 8 % mayores y fruta un 12 % mayor, con bases y centros conservados. Regenerado el OBJ con las mismas 1.851 figuras, 26.168 triángulos, malla y atlas; vértices dentro de las baldas y fotos por encima del relleno en las 41 ubicaciones.
- El código de navegación, la vista inicial y los controles permanecen idénticos. Recorrido con rueda real, giro izquierdo, desplazamiento derecho, selección, drawer, gestos táctiles simulados, cancelación, cuatro tamaños y ciclo de salida/reentrada de Ionic.
- La misma ampliación desplaza el objetivo unos 30.6 píxeles con zoom central y menos de 0.01 con zoom al cursor. El arrastre conserva su sensibilidad dependiente del zoom, medida y documentada.
- Build móvil y 30 comprobaciones correctos, sin errores JavaScript/WebGL. Mediana de frame 6.9 / 6.9 ms antes/después en este ordenador. Sin escrituras de API, dependencias o tests permanentes. Teléfono físico pendiente.
- [Código, recorrido y resultados](./docs/alimentos-navegacion-20261204.md) · [Evidencia](./docs/alimentos-navegacion-20261204.json) · [Vista general](./docs/bocetos-redisenio/44-alimentos-ampliados.png) · [Detalle](./docs/bocetos-redisenio/45-alimentos-ampliados-detalle.png).

### Núcleo 41 — Fotos OBJ mayores y siempre de frente (04/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

- Conservados los OBJ originales como hijos de los muebles. Fotos un 60 % mayores respecto al bloque anterior (factor 1.25 → 2), con la altura compensada para quedar sobre las baldas.
- La matriz de dibujo gira la foto alrededor de su centro mundial para mirar a la cámara. El nodo y el anclaje permanecen fijos; sin tarjetas HTML, líneas o recolocación en pantalla. El mismo cálculo se aplica a la selección por color.
- Nombre al pasar el ratón mediante el título nativo; tocar sigue abriendo la ficha existente. Conservados el filtro de comprado, los recursos, el encuadre y los controles. Sin dependencias nuevas.
- Build, lint y 30 comprobaciones de navegador correctos, con giros de 360°, cuatro tamaños y salida/reentrada. Cámara y proyección idénticas antes/después en tres poses; prueba adicional con siete productos. Sin errores JavaScript/WebGL, escrituras de API o tests permanentes. Teléfono físico pendiente.
- [Código exacto y motivos](./docs/pines-obj-frente-camara-20261204.md) · [Evidencia](./docs/pines-obj-frente-camara-20261204.json) · [Principal](./docs/bocetos-redisenio/47-pines-obj-frontales.png) · [Opuesta](./docs/bocetos-redisenio/48-pines-obj-vista-opuesta.png).

### Núcleo 42 — Gestión de ubicaciones desde productos y catálogo (04/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

- Recuperado GET /todasUbicaciones y el selector completo; editor compartido para añadir, cambiar y retirar asignaciones desde lista, ficha y edición del producto. Admite productos distintos en el mismo hueco y rechaza duplicados del mismo producto.
- Catálogo con búsqueda por referencia/hueco, paginación de diez registros, borrador separado, guardado real mediante PUT, cancelación correcta y productos asociados visibles. Alta y eliminación confirmadas; errores y reintento.
- Fechas opcionales coherentes con el modelo, periodo validado y sesión vigente en cada petición. Se conservan el esquema, los roles, el motor móvil, las dependencias y las ediciones previas del usuario.
- Build web, lint dirigido y sintaxis correctos; 44 comprobaciones API y 36 de navegador con MariaDB temporal y cuatro tamaños. Servicios habituales reiniciados y selector real verificado mediante lectura. Sin cambios en la base de trabajo; pruebas temporales retiradas.
- [Código y motivos](./docs/gestion-ubicaciones-20261204.md) · [Diff completo](./docs/gestion-ubicaciones-20261204.patch) · [Evidencia](./docs/gestion-ubicaciones-20261204.json) · [Editor](./docs/bocetos-redisenio/49-editor-ubicaciones-producto.png). El historial completo de traslados y la pila visual del motor quedan fuera de este bloque.

### Núcleo 43 — Pulido visual de ubicaciones y asignaciones (04/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

- Pulidos catálogo, editor compartido, alta y accesos desde productos/ficha/edición con la paleta clara existente. Mejorados jerarquía, alineación, referencias, controles y estados.
- Editor con cabecera de cierre fija y contenido desplazable; columnas en escritorio y distribución vertical en móvil. Tabla adaptada a filas con etiquetas en pantallas estrechas.
- Once archivos HTML/CSS; métodos, API, enlaces de formularios, datos y motor intactos. Sin dependencias nuevas ni modo oscuro.
- Build correcto y 39 comprobaciones de navegador, hasta 320 px y ventana baja, con carga, error/reintento, nombre largo y varias asignaciones. Sin errores JavaScript o escrituras de datos. Estilos dentro de los límites existentes y archivos temporales retirados.
- [Código y motivos](./docs/estetica-ubicaciones-20261204.md) · [Diff del pulido](./docs/estetica-ubicaciones-20261204.patch) · [Evidencia](./docs/estetica-ubicaciones-20261204.json) · [Editor](./docs/bocetos-redisenio/53-editor-ubicaciones-pulido.png) · [Catálogo](./docs/bocetos-redisenio/52-ubicaciones-pulidas.png).

### Núcleo 44 — Ubicación única y ajustes del panel (04/12/2026)

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

- Cada producto puede tener una sola ubicación; varios productos pueden compartirla. API con validación por producto y transacción para altas simultáneas. Cambio sobre la asignación existente; esquema y datos conservados.
- Ubicación compacta solo en el primer paso de Editar producto. Editor de una columna; al guardar correctamente cierra y actualiza la vista. Los errores conservan el borrador.
- Ubicaciones muestra buscador, alta y listado sin título introductorio. Selector de Promociones / Tipos de promoción con modo activo visible y acceso por teclado.
- Compilación correcta, 13 comprobaciones de API y 35 de navegador. Pruebas sobre MariaDB temporal, sin escrituras en la base del usuario; servicios locales recargados y scripts temporales retirados.
- [Archivos, código y motivos](./docs/ajustes-ubicaciones-promociones-20261204.md) · [Diff del bloque](./docs/ajustes-ubicaciones-promociones-20261204.patch) · [Evidencia](./docs/ajustes-ubicaciones-promociones-20261204.json) · [Editor](./docs/bocetos-redisenio/58-ubicacion-unica-producto.png) · [Selector](./docs/bocetos-redisenio/60-selector-promociones.png).

### Núcleo 45 — Testing general del estado publicado (05/12/2026)

Estado: comprobaciones terminadas sobre `e1cb4d06`; **sin cambios funcionales, commit ni push**.

- Compilaciones web/móvil correctas. API: 101 comprobaciones y 16 imágenes correctas. Tests existentes: móvil 35/35 y web 2/4.
- Navegador: app móvil 53/53 y web 42/43. Probados motor, drawer, compra, registro/login, ubicaciones, estadísticas, roles y exportaciones; datos de CSV/XLSX verificados.
- Pendientes encontrados: el buscador de promociones no filtra; un test web conserva el texto inicial de Angular y otro no proporciona HttpClient. No se han corregido durante la auditoría. Dataset conserva sus dos limitaciones ya conocidas.
- Datos del usuario conservados, verificados en diez tablas. Base, API y scripts temporales retirados; servicios habituales arrancados. Prueba en teléfono físico y otros navegadores pendiente.
- [Informe, reproducción de fallos y propuestas](./docs/TESTING_20261205.md) · [Evidencia](./docs/TESTING_20261205.json).

### Núcleo 46 — Pilas de productos por ubicación en el motor (07/12/2026)

Estado: aplicado y comprobado en `local`; **sin commit ni push**.

- Implementada la guía: un producto conserva su tarjeta; varios en un hueco forman una pila OBJ con contador de productos distintos. Tocar despliega; elegir abre la ficha existente y recoge. Fondo, otra pila y Escape cierran.
- Hasta tres capas cerradas, páginas de hasta cuatro fotos en móvil/seis en escritorio, controles 3D y distribución dentro del espacio visible. Nodos anclados al mueble; fotos siempre mirando a cámara. Picking separado del ID real de producto.
- Compra, cantidades, bajas y máscaras sincronizadas con los métodos existentes. Reutilización de recursos, RAF pausado al ocultar y descarte de cargas tardías. API, esquema, cámara, iluminación y demás estilos conservados; sin dependencias nuevas.
- Build y lint correctos, 48 tests y 130 comprobaciones de navegador correctos, incluidas veinte tarjetas y ubicación en el borde. Base y archivos de prueba retirados; diez tablas del usuario idénticas antes/después. Teléfono físico pendiente.
- [Código, motivos y uso](./docs/grupos-pines-20261207.md) · [Diff](./docs/grupos-pines-20261207.patch) · [Evidencia](./docs/grupos-pines-20261207.json) · [Despliegue](./docs/grupos-pines-20261207/02-tres-productos.png) · [Veinte productos](./docs/grupos-pines-20261207/03-veinte-productos.png).

### Núcleo 47 — Lote de ocho productos para probar las pilas (07/12/2026)

Estado: imágenes y datos preparados en local; **sin commit ni push**.

- Cuatro imágenes nuevas generadas con imagegen y cuatro fotos recuperadas. Ocho productos identificados como PRUEBA PILAS, todos en B5, en la cuenta habitual y en la demo. Dos comprados y arroz con cantidad dos para comprobar la diferencia entre productos y unidades.
- Conservados los tres artículos anteriores de la cuenta habitual y los productos originales. Comprobadas las dos páginas y las cuatro imágenes nuevas: ocho verificaciones correctas, sin errores JavaScript/WebGL. Sin cambios de lógica.
- SQL opcional e idempotente para repetir el lote en una base demo; IDs y retirada de esta instalación guardados en .local.
- [Uso y datos añadidos](./docs/demo-pilas-20261207.md) · [Evidencia](./docs/demo-pilas-20261207.json) · [SQL opcional](./database/demo-pilas-20261207.sql) · [Captura](./docs/demo-pilas-20261207/02-pagina-1.png).

### Núcleo 48 — Pilas visibles, sin páginas y mapa fijo al desplegar (07/12/2026)

Estado: aplicado y comprobado en `local`; **sin commit ni push**. Sustituye la paginación descrita en los núcleos 46 y 47.

- Capas cerradas más separadas, con leves giros y borde salvia. Al abrir aparecen todos los productos juntos en una cuadrícula adaptada al espacio, sin flechas ni páginas.
- El contador se transforma en una X de 44 px para cerrar. Rueda, giro, desplazamiento y pellizco quedan bloqueados mientras la pila está abierta; vuelven a funcionar al cerrarla. Selección de producto, fondo y Escape conservan su comportamiento.
- Datos B5, anclaje OBJ, cámara inicial, luces y máscaras de comprado conservados. Sin dependencias nuevas.
- Build y lint correctos, 45 tests y 85 comprobaciones de navegador correctos en cinco tamaños. Pruebas temporales retiradas; teléfono físico pendiente.
- [Código, motivos y uso](./docs/pilas-interaccion-20261207.md) · [Diff de este bloque](./docs/pilas-interaccion-20261207.patch) · [Evidencia](./docs/pilas-interaccion-20261207.json) · [Pila](./docs/pilas-interaccion-20261207/01-pila-cerrada.png) · [Ocho productos](./docs/pilas-interaccion-20261207/02-ocho-productos.png).

### Núcleo 49 — Pila compacta y portada por orden de alta (07/12/2026)

Estado: aplicado y comprobado en `local`; **sin commit ni push**. Ajusta la pila cerrada del núcleo 48.

- Tarjetas rectas y alineadas, con 4 px de reborde por capa y como máximo 8 px de extensión. Contador más próximo a la pila.
- La portada y el despliegue respetan el orden en que se añaden los productos; las respuestas de la API no lo alteran. Al recargar se reconstruye por el ID de la línea de compra. Eliminar y volver a añadir coloca el producto al final.
- Conservados despliegue sin páginas, X, bloqueo de navegación, datos, cámara e iluminación. Sin dependencias nuevas.
- Build y lint correctos, 43 tests y 23 comprobaciones de navegador correctos. Spec temporal retirado; teléfono físico pendiente.
- [Código y motivos](./docs/pilas-compactas-orden-20261207.md) · [Diff](./docs/pilas-compactas-orden-20261207.patch) · [Evidencia](./docs/pilas-compactas-orden-20261207.json) · [Captura](./docs/pilas-compactas-orden-20261207/01-pila-compacta.png).

### Núcleo 50 — Buscador de promociones y tests web (07/12/2026)

Estado: aplicado y comprobado en `local`; **sin commit ni push**. Corregidos WEB-01, TEST-01 y TEST-02 de la auditoría del núcleo 45.

- Búsqueda por nombre en Promociones y Tipos, aplicada en MariaDB antes de paginar. Total filtrado, regreso al inicio al buscar/cambiar de modo, caracteres literales y cancelación de consultas anteriores. Estados de carga, vacío y error/reintento con los estilos existentes.
- Corregidos los dos specs existentes: RouterOutlet real en AppComponent y HTTP/router de pruebas en DatosComponent. Se conservan estos archivos; el spec adicional de regresión se retira.
- Build web y sintaxis correctos; 4 tests existentes y 9 temporales correctos, 49 comprobaciones con MariaDB separada y 27 de navegador, incluidas 6 sobre los servicios habituales. Base temporal retirada y diez tablas de trabajo sin cambios. Servicios locales recargados y arrancados.
- Por decisión del usuario, el cierre se limita a ejecución local y portfolio: la prueba en teléfono físico queda fuera del alcance. Sin cambios en la app móvil, dependencias o esquema.
- [Código, motivos y uso](./docs/promociones-tests-web-20261207.md) · [Diff](./docs/promociones-tests-web-20261207.patch) · [Evidencia](./docs/promociones-tests-web-20261207.json) · [Captura](./docs/promociones-tests-web-20261207/01-buscador-promociones.png).
