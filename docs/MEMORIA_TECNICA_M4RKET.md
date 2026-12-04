# m4rket: cambios, arquitectura y flujo de datos

Fecha: 04/12/2026. Código de referencia: rama `local`, commit `ed89de90`.

Esta memoria describe el código recuperado y las mejoras ya publicadas hasta ese commit. Agrupa el registro de los núcleos 1–41 del [README](../README.md#registro-de-recuperación). Los informes anteriores conservan sus mediciones y capturas de cada etapa; esta página resume el estado posterior a esas etapas.

## 1. Qué es el proyecto

m4rket es un proyecto académico del equipo 4AM para localizar visualmente productos dentro de un supermercado. Combina una app Ionic con mapa 3D, lista de compra y fichas de producto, y una web Angular con un panel de gestión y análisis para trabajadores.

La recuperación posterior ha permitido ejecutarlo con una base MariaDB de demostración en local. Se ha conservado la base funcional del proyecto y se han corregido fallos de carga, navegación, sincronización y presentación. Las ampliaciones visuales y estadísticas se han aplicado en los bloques autorizados.

La web pública y el panel privado pertenecen a la misma aplicación Angular del puerto 4200. La app móvil en navegador es otro proyecto, en el puerto 4201. Ambos comparten la API del puerto 3030.

## 2. Cambios realizados y motivo

| Área y núcleos | Trabajo realizado | Resultado |
| --- | --- | --- |
| Recuperación de API y entorno, 1–4 | Reconstrucción del esquema y datos demo; corrección de consultas, ediciones, paginación, relaciones y fotos; proxies, comandos de preparación y builds. | API, web e Ionic vuelven a ejecutarse con MariaDB local. |
| Base de datos local, 6, 11 y 36 | Preparación de MariaDB en XAMPP y de la cuenta de conexión; diagnóstico y reparación autorizada de tablas internas de permisos dañadas, con respaldos. | Se recupera el acceso a los datos sin reimportar ni vaciar las tablas de la aplicación. La causa física de la corrupción recurrente no se ha determinado. |
| Histórico y repositorio, 7–10 | Conservación de ramas e historial; copia pública revisada para retirar credenciales; recuperación en `local` y proyecto directamente en la carpeta `m4rket`. | Histórico de referencia separado del trabajo de recuperación; copia original exacta conservada en un espejo privado. |
| Bocetos y diagnóstico, 5, 13 y 14 | Referencias del supermercado, app y panel; revisión de funcionalidades, código y prioridades. | Las propuestas visuales quedan identificadas como bocetos; no se confunden con pantallas implementadas. |
| Registro y login, 12 y 18 | Validación de campos y género, errores visibles, prevención de envíos duplicados, sesión coherente y acceso con cuentas registradas. | El login utiliza las credenciales de cada cuenta; no está limitado a las cuentas demo. |
| Carga y estructuras del motor, 15–17 | Espera de descarga y decodificación de texturas, reutilización de recursos, control de cargas concurrentes, liberación al salir y pantalla de carga ligada al estado real. | Se evitan recursos duplicados, dibujos antes de tener imágenes y respuestas tardías sobre escenas cerradas. |
| Drawer y Home, 19–20 | Arrastre continuo con tres posiciones, alturas adaptables, scroll, limpieza de eventos, cancelación de búsquedas antiguas y orden de las operaciones; temporizador ligado al uso de la vista. | Lista, ficha y mapa se coordinan; se reducen estados antiguos y peticiones repetidas. |
| Canvas y cámara, 21–22, 25 y 39 | Marco móvil en escritorio, canvas adaptable, centro estable, giro directo con límites de inclinación y zoom hacia el cursor. | El mercado se puede explorar sin la antigua barra de giro. Vista inicial actual: giro 0°, inclinación 25° y zoom 0.58. |
| Modelos e iluminación, 23–24 y 38 | Sustitución del mobiliario por OBJ con UV y normales; atlas de materiales; corrección de normales, luz y color; aumento de muebles y giro de frigoríficos hacia el interior. | Mobiliario más claro y legible. Se mantiene la distribución de las 41 ubicaciones. No se ha añadido un pase de sombras. |
| Disposición y estilo móvil, 26–29 y 33 | Paleta clara marfil/pino/salvia, cabecera y buscador, marco móvil, acceso y registro coherentes; salida al final del menú; organización por funcionalidades. | El drawer se superpone al mapa: subirlo no reduce el tamaño del supermercado. No se ha implementado modo oscuro. |
| Lista, búsqueda y favoritos, 28 y 30–32 | Comprados al final e identificados sin aumentar la fila; filtro verde en la foto 3D; buscador separado de la lista, limpieza al seleccionar y favoritos al abrirlo sin texto. | El estado de compra se distingue tanto en la lista como en el mapa. Los favoritos reutilizan el historial de consultas. |
| Estadísticas y panel privado, 34–35 | Agregación de datos en la API, periodos coherentes, comparaciones, series diarias, rankings, usuarios, tiempos y zonas; estilo compartido del panel y formularios. | Los gráficos del panel muestran registros de la base y estados de carga, vacío y error. La landing pública se conserva. |
| Alimentos y pines 3D, 37–41 | Relleno agrupado de estanterías, alimentos mayores y fotografías OBJ más grandes, orientadas a la cámara sin desplazar su centro mundial. | Supermercado más lleno y productos de la lista más reconocibles. Los pines siguen vinculados a sus muebles, sin tarjetas HTML ni líneas. |

### Últimos cinco commits publicados

| Núcleo | Commit | Contenido |
| --- | --- | --- |
| 37 | `357ee990` | Relleno 3D de lineales. |
| 38 | `76e3487c` | Muebles mayores y frigoríficos hacia dentro. |
| 39 | `3f362b4e` | Vista inicial y zoom hacia el cursor. |
| 40 | `fec2d387` | Envases un 8 % mayores y fruta un 12 % mayor. |
| 41 | `ed89de90` | Fotos OBJ un 60 % mayores respecto al bloque anterior y siempre de frente. |

El relleno contiene 1.851 figuras y añade 26.168 triángulos, agrupados en un OBJ y un atlas de 512 × 512. Es una representación visual genérica: no equivale al stock guardado en MariaDB ni a una unidad 3D por artículo del catálogo.

## 3. Tecnologías y responsabilidad de cada capa

Versiones principales declaradas en los manifiestos del código de referencia; se indican sus familias, no una actualización de dependencias.

| Capa | Tecnologías | Uso real |
| --- | --- | --- |
| App móvil | Angular 17, Ionic 7, TypeScript 5.2, HTML y SCSS | Acceso, registro, mapa, drawer, lista, buscador y ficha. |
| Estado y peticiones | Angular HttpClient y RxJS 7.8 | Comunicación HTTP, suscripciones y cancelación de peticiones obsoletas. |
| Integración móvil | Capacitor 5 | Integración de plataforma existente. En esta recuperación se verifica la ejecución en navegador; no se acredita una nueva build nativa Android/iOS. |
| Motor 3D | WebGL2, GLSL, gl-matrix 3 y webgl-obj-loader 2 | Escena propia, matrices, OBJ, texturas, iluminación, selección por color y fotografías orientadas a la cámara. |
| Web y panel | Angular 17, TypeScript, Angular Material/CDK 17, Bootstrap 5 y estilos propios | Web pública y administración tras el login: productos, promociones, ubicaciones, cuentas y estadísticas. |
| Gráficos | Apache ECharts 5 | Panel estadístico web y gráfico nutricional existente en la ficha móvil. |
| Exportación web | Herramientas CSV, SheetJS/XLSX, pdfmake y file-saver | Exportaciones existentes del dataset. |
| API | Node.js, Express 4 y JavaScript | Endpoints REST, JSON, validaciones y gestión de imágenes. La raíz declara Node ≥20; se han documentado comprobaciones con Node 20 y 24. |
| Datos | Sequelize 6 con dialecto `mysql` y controlador mysql2 3 | Modelos y relaciones, consultas y agregaciones sobre MariaDB. |
| Persistencia | MariaDB, InnoDB y SQL | Diez tablas, claves, relaciones y datos de demostración. Entorno local documentado: MariaDB 10.4.32 en XAMPP. |
| Sesión y configuración | JWT, bcryptjs, express-validator y dotenv | Verificación de contraseñas, tokens, validaciones y configuración local. No implica una política nueva de permisos. |
| Recursos | OBJ, PNG, SVG y archivos de fotografías | Mobiliario y relleno estáticos; fotos del catálogo servidas por la API desde `uploads`. |
| Desarrollo y comprobación | Git/GitHub, npm, Angular CLI, TypeScript, ESLint y Playwright CLI | Historial, preparación, compilaciones, revisión y pruebas de navegador. |

El motor mostrado utiliza WebGL2 directamente. Aunque hay dependencias de Three.js en el manifiesto móvil, no se presenta la escena actual como un motor construido con Three.js. Tampoco se utiliza SQLite como base de la recuperación, aunque figure entre las dependencias heredadas del backend. XAMPP aporta MariaDB; la API está escrita en Node.js, no en PHP.

## 4. Esquema de arquitectura y tecnologías

```mermaid
flowchart TD
  comprador["Persona que usa la app"] --> movil["App móvil · 4201<br/>Angular + Ionic + TypeScript"]
  trabajador["Trabajador / administrador"] --> web["Web y panel privado · 4200<br/>Angular + ECharts"]
  movil -->|"HTTP /api · JSON y x-token"| proxy["Proxy de desarrollo de cada cliente"]
  web -->|"HTTP /api · JSON y x-token"| proxy
  proxy --> api["API compartida · 3030<br/>Node.js + Express"]
  api --> orm["Modelos y consultas<br/>Sequelize + mysql2"]
  orm --> db[("MariaDB · 3306<br/>m4rket_local · 10 tablas")]
  api --> fotos["uploads<br/>Fotografías del catálogo"]
  movil --> motor["Motor propio WebGL2<br/>gl-matrix + GLSL + cargador OBJ"]
  motor --> estaticos["assets/motor<br/>OBJ, texturas y shaders"]
  fotos -->|"Foto usada como textura del pin"| motor
```

El proxy corresponde al arranque de desarrollo documentado. MariaDB guarda la referencia de la foto, mientras que el archivo se guarda en `uploads`. El navegador descarga los OBJ y shaders estáticos desde la app, y las fotos de producto mediante la API. El motor y MariaDB no se comunican directamente.

## 5. Cómo circulan los datos

### Acceso y sesión

1. El formulario envía correo y contraseña a `POST /api/login`.
2. La API busca la cuenta y compara la contraseña con el hash bcrypt almacenado en `usuarios`.
3. Si coincide, devuelve un JWT y los datos de identidad necesarios para la sesión.
4. Los servicios de frontend envían el token vigente mediante la cabecera `x-token` en las peticiones protegidas. La API dispone también de renovación del token.

Las cuentas de aplicación (`usuario`, `admin`, `superAdmin`) son distintas de la cuenta de conexión de MariaDB. Los roles y guards existentes se conservan; los controles de interfaz no equivalen a una política completa de autorización del servidor.

### Del catálogo al mapa

Los servicios de Angular piden productos, lista, promociones y ubicaciones. La API obtiene las relaciones en MariaDB y devuelve JSON. El drawer presenta las fichas y la lista; el motor crea los pines que corresponden a sus productos.

La ubicación no llega como coordenadas GPS o XYZ. MariaDB guarda una referencia y una posición, por ejemplo `A` y `0`. El motor resuelve `A0` contra el índice del mueble definido en el código. Las 41 posiciones son A0–A9, B0–B9, C0–C9, D0–D9 y E0. La distribución y las transformaciones 3D pertenecen a la escena, no a una tabla de coordenadas.

El pin es el OBJ original, hijo de ese mueble, con la fotografía como textura. Al girar cambia su orientación de dibujo hacia la cámara, conservando el centro mundial. El pase visible y el de selección por color usan la misma transformación; tocarlo abre su ficha existente.

### De una compra marcada al panel web

```mermaid
sequenceDiagram
  actor Persona
  participant App as App Ionic / drawer
  participant API as API Express
  participant DB as MariaDB
  participant Motor as Motor WebGL2
  participant Web as Panel Angular
  Persona->>App: Marcar artículo como comprado
  App->>API: Actualizar fila de /api/listacompra
  API->>DB: Guardar comprado y datos de la fila
  DB-->>API: Resultado
  API-->>App: Confirmación
  App->>Motor: Actualizar el pin y su filtro verde
  App->>API: POST /api/contadores con evento comprado
  API->>DB: Insertar interacción
  Note over App,DB: El evento estadístico es una petición independiente
  Web->>API: GET /api/estadisticas con inicio y fin
  API->>DB: Agregar contadores, productos y ubicaciones
  DB-->>API: Resultados del periodo
  API-->>Web: JSON del panel
  Web->>Web: Dibujar indicadores, gráfico, rankings y tabla
```

Una operación de lista y su evento estadístico no forman una transacción única: el fallo de registro estadístico puede dejar una compra guardada sin su evento. El panel consulta los eventos existentes; no hay una transmisión automática mediante WebSockets. Marcar comprado no cobra, no descuenta necesariamente stock ni registra una venta de caja.

### Qué calcula el panel

| Indicador | Fuente y cálculo |
| --- | --- |
| Consultas, añadidos, eliminaciones y marcas de compra | Recuento de los eventos `buscado`, `anadido`, `eliminado` y `comprado` en el periodo. Son acciones, no unidades vendidas. |
| Usuarios con actividad | IDs de usuario distintos con eventos reconocidos, excluyendo identificadores vacíos. Los usuarios diarios se calculan por día. |
| Tiempo medio por tramo | Segundos válidos de eventos `activo` divididos entre tramos con duración válida; cero es válido, nulos y negativos se excluyen. |
| Media diaria por usuario | Segundos válidos identificados divididos entre parejas distintas usuario-día con duración válida. |
| Variación entre periodos | `(actual − anterior) / anterior × 100`, con un periodo anterior de igual duración. Si no hay base anterior, no se inventa el porcentaje. |
| Ranking de productos | Suma de acciones del tipo elegido por producto; diez primeros, con desempate por ID. |
| Evolución diaria | Un registro por día del intervalo, incluyendo ceros para días sin actividad. |
| Interés por zonas | Consultas y localizaciones asociadas a las zonas vigentes del producto en la fecha del evento. No representa personas que caminaron por esa zona. |
| Relación marcas/añadidos | `marcas de compra / añadidos × 100`; puede superar el 100 % y no se presenta como conversión de ventas. |

La agregación utiliza cinco consultas dentro de una transacción de lectura `REPEATABLE READ`. Los filtros incluyen ambos días completos y permiten 7, 30, 365 días o un intervalo de hasta 366 días.

La app actual registra consultas, añadidos, eliminaciones, compras marcadas y tramos de uso. QR, secciones y localizaciones solo tienen cifras cuando existen registros históricos o importados. Los datos demo también cuentan; la tabla no contiene una marca que los separe automáticamente. Fórmulas y reglas completas en [ESTADISTICAS_WEB.txt](../ESTADISTICAS_WEB.txt).

## 6. Modelo de datos

| Tabla | Responsabilidad |
| --- | --- |
| `usuarios` | Identidad, correo, hash de contraseña, género y rol. |
| `productos` | Nombre, categoría, marca, precios, stock, nutrición y referencia de fotografía. |
| `ubicaciones` | Referencia y posición utilizadas para identificar un mueble. |
| `en_ubicacion` | Relación producto–ubicación y fechas de vigencia. |
| `tipo_promocion` | Tipos y modificadores de promoción. |
| `promociones` | Nombre, periodo y tipo asociado. |
| `en_promocion` | Relación producto–promoción y precio asociado. |
| `lista_compra` | Filas que relacionan usuario y producto con cantidad, fecha y estado comprado. No hay una tabla independiente de cabeceras de listas. |
| `datos_contadores` | Eventos de interacción, fecha, referencia de producto/usuario y duración cuando corresponda. |
| `datos_tiempo` | Intervalos temporales del modelo heredado, con referencias a usuario y fila de lista. El panel nuevo obtiene las medias de uso de los eventos `activo` de `datos_contadores`. |

```mermaid
erDiagram
  usuarios ||--o{ lista_compra : idUsu
  productos ||--o{ lista_compra : idProd
  productos ||--o{ en_ubicacion : idProd
  ubicaciones ||--o{ en_ubicacion : idUbi
  tipo_promocion |o--o{ promociones : id_tipoPromo
  productos ||--o{ en_promocion : idProd
  promociones ||--o{ en_promocion : idPromo
  usuarios |o--o{ datos_tiempo : idUsu
  lista_compra |o--o{ datos_tiempo : idLista
  datos_contadores {
    int id PK
    string nombre
    int idProd "referencia sin FK"
    string id_usuario "referencia sin FK"
    datetime fecha
    int tiempo_uso
  }
```

Notación de cardinalidades: [referencia oficial de Mermaid](https://mermaid.js.org/syntax/entityRelationshipDiagram.html#relationship-syntax).

El esquema SQL contiene diez tablas InnoDB y nueve claves foráneas. `datos_contadores` se relaciona lógicamente con productos y usuarios mediante sus identificadores, pero esas columnas no tienen claves foráneas en el SQL. Por eso se representa por separado y pueden conservarse eventos de productos eliminados.

El SQL de instalación reconstruye la estructura a partir de modelos y peticiones; no es una copia de la antigua base universitaria. Su carga inicial incluye seis usuarios, dieciséis productos, cuarenta y una ubicaciones y datos demo de promociones, listas y actividad. Esos recuentos describen la importación inicial, no el estado actual de una base utilizada después. [Esquema SQL](../database/m4rket_local.sql) · [Manifiesto demo](../database/demo-manifest.json).

## 7. Nuestro flujo de trabajo

```mermaid
flowchart TD
  necesidad["Necesidad o fallo detectado"] --> diagnostico["Revisar el código y reproducir el problema"]
  diagnostico --> propuesta["Explicar diagnóstico, alcance y solución"]
  propuesta --> decision{"Aprobación del usuario"}
  decision -->|"Revisar alcance"| propuesta
  decision -->|"Aprobado"| implementar["Trabajar un núcleo en la rama local"]
  implementar --> verificar["Tipos, lint, build y pruebas pertinentes"]
  verificar --> correcto{"Resultado correcto"}
  correcto -->|"Corregir"| implementar
  correcto -->|"Sí"| documentar["Mostrar código y motivos<br/>Actualizar README y guardar evidencia"]
  documentar --> revision["Revisión y prueba del usuario"]
  revision --> permiso{"Autorización expresa de commit / push"}
  permiso -->|"Ajustar"| implementar
  permiso -->|"Autorizado"| commit["Commit por núcleo en local"]
  commit --> push["Push a origin/local"]
  push --> siguiente["Comprobar sincronización y pasar al siguiente bloque"]
```

Se conserva lo que ya funciona. Los cambios de alcance se consultan antes de aplicarlos. Las peticiones obsoletas, los fallos de red y la limpieza de recursos forman parte de la revisión cuando afectan al bloque.

Las pruebas nuevas se crean como archivos temporales y se eliminan después, por la preferencia acordada; sus resultados quedan en la documentación. Las pruebas sobre datos se aíslan en una base temporal o interceptan las escrituras cuando solo se necesita comprobar la interfaz. No se publica automáticamente tras implementar: el usuario autoriza guardar y subir, y puede autorizar ambas acciones en momentos distintos.

La rama `main` conserva la referencia histórica revisada para publicación; `local` contiene la recuperación y evolución. La copia pública mantiene autores y relaciones históricas, con hashes distintos después de retirar credenciales. El espejo privado conserva el original exacto.

## 8. Ejecución y límites actuales

Para otra instalación: Node/npm, MariaDB y los pasos de [README_LOCAL.md](../README_LOCAL.md). La configuración privada se guarda en `backend/.env.local`, fuera del versionado. No se incluyen credenciales en esta memoria.

```text
Primera preparación: npm run setup → configurar MariaDB → importar el SQL
Arranque habitual:  iniciar MariaDB en XAMPP → npm start
Comprobación:       npm run build
```

`npm start` arranca API, web e Ionic; no instala ni inicia MariaDB. `.local` no es necesaria para el arranque habitual. Las fotos y los modelos se conservan en el repositorio; `dist` contiene los builds generados.

El resultado es una demostración local de localización visual y lista, con gestión y analítica de interacciones. No incluye pagos, pedidos ni validación sobre un supermercado físico. No se han recuperado los datos reales del servidor universitario. OVH, Prometheus, chatbot y dominio quedan fuera de esta recuperación.

Siguen pendientes la validación en teléfono físico y las compilaciones nativas. La ficha y el buscador del dataset público no tienen una implementación completa recuperada; la página corporativa `/corp` tampoco se ha localizado. Los permisos originales del servidor se mantienen por decisión del usuario. La analítica nueva se ha desarrollado para el panel web; no debe confundirse con un panel equivalente completo en la app móvil.

Hay compilaciones y verificaciones documentadas por bloques; esta memoria no supone repetirlas ni certificar todas las combinaciones posibles del proyecto. Como referencias: recuperación de API con 61 comprobaciones y 16 imágenes; estadísticas con 94 comprobaciones de API y 38 de navegador; último bloque OBJ con 30 comprobaciones, build y lint correctos. Son verificaciones de etapas distintas y no una única suite actual. El rendimiento del relleno se midió en este ordenador, no en un móvil físico.

## 9. Documentación y vistas de referencia

- [Motor: carga y recursos](./motor-carga-20261130.md) y [estructuras](./motor-estructuras-20261130.md).
- [Drawer](./drawer-20261201.md), [Home](./home-20261201.md) y [login](./login-cuentas-20261130.md).
- [Organización del código móvil](./estructura-src-movil-20261203.md).
- [Lista y comprados](./lista-compra-comprados-20261203.md), [buscador](./buscador-movil-20261203.md) y [favoritos](./favoritos-buscador-20261203.md).
- [Acceso, registro y menú](./acceso-registro-menu-20261203.md).
- [Estadísticas y estilo del panel web](./estadisticas-web-20261203.md).
- [Relleno 3D](./relleno-lineales-20261204.md), [proporciones](./proporciones-motor-20261204.md), [zoom](./vista-zoom-cursor-20261204.md), [alimentos y navegación](./alimentos-navegacion-20261204.md) y [pines OBJ](./pines-obj-frente-camara-20261204.md).
- [Vista real de la app](./bocetos-redisenio/47-pines-obj-frontales.png), [vista opuesta](./bocetos-redisenio/48-pines-obj-vista-opuesta.png) y [panel estadístico](./bocetos-redisenio/32-estadisticas-web.png). Las capturas muestran los datos de prueba de su bloque.
- [Bocetos de app y web](./bocetos-redisenio/LEEME.md) y [referencias del mapa](./bocetos-mapa/LEEME.md). Son propuestas visuales, no una lista de funcionalidades terminadas.

## 10. Texto base para el portafolio

> m4rket es un proyecto académico desarrollado en equipo para localizar productos mediante un supermercado 3D y organizar una lista de compra. Participé de forma transversal en la app Ionic/Angular, la web de gestión, la API y la integración de datos. En su recuperación posterior reconstruí el entorno local con MariaDB y trabajé en la estabilidad del motor WebGL, la navegación, la sincronización de la lista, el aspecto visual y las estadísticas de interacción del panel web. La demostración utiliza datos de ejemplo y conserva el historial del proyecto original.

Esta memoria y el [esquema en texto plano](./ESQUEMA_M4RKET.txt) son documentación nueva. Su creación no modifica la lógica de la aplicación ni implica un nuevo commit o push.

## Regla de ubicación actualizada (núcleo 44)

Cada producto tiene como máximo una ubicación; una ubicación puede agrupar varios productos. Se valida en la API con transacción por producto, sin cambiar el esquema ni los arrays del JSON consumidos por el motor. El esquema relacional anterior describe las tablas; esta regla de negocio restringe sus escrituras. [Detalle y comprobaciones](./ajustes-ubicaciones-promociones-20261204.md).
