# Arquitectura, tecnologías y flujo de datos

Actualizado el 14/12/2026.

## 1. Qué es m4rket

Proyecto académico en equipo para localizar productos en un supermercado 3D y gestionar una lista de compra. La recuperación reúne app Ionic, web Angular, API Express y Postgres con datos de demostración. La web pública y el panel comparten el puerto 4200; Ionic usa el 4201 y ambos acceden a la API del 3030.

La estructura activa y los puntos de entrada están en [estructura.md](./estructura.md). Los motivos de los cambios se conservan en [cambios.md](./cambios.md).

## 2. Tecnologías y responsabilidad de cada capa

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
| API | Node.js, Express 4 y JavaScript | Endpoints REST, JSON, validaciones y gestión de imágenes. Node 24. Dos entradas: pública, para la app, y completa, para el uso local con el panel. |
| Datos | Sequelize 6 con dialecto `postgres` y controlador pg 8 | Modelos y relaciones, consultas y agregaciones sobre Postgres. |
| Persistencia | Postgres en Neon | Diez tablas de la aplicación y una de límites de uso, claves, relaciones y datos de demostración, creados mediante migraciones. |
| Sesión y configuración | JWT, bcryptjs, express-validator y dotenv | Verificación de contraseñas, tokens, validaciones, permisos por rol en el servidor y configuración. |
| Recursos | OBJ, PNG, SVG y archivos de fotografías | Mobiliario y relleno estáticos; fotos del catálogo servidas por la API desde `uploads`. |
| Desarrollo y comprobación | Git/GitHub, npm, Angular CLI, TypeScript, ESLint y Playwright CLI | Historial, preparación, compilaciones, revisión y pruebas de navegador. |

El motor mostrado utiliza WebGL2 directamente. Aunque hay dependencias de Three.js en el manifiesto móvil, no se presenta la escena actual como un motor construido con Three.js. La API está escrita en Node.js, no en PHP.

## 3. Esquema de arquitectura y tecnologías

```mermaid
flowchart TD
  comprador["Persona que usa la app"] --> movil["App móvil · 4201<br/>Angular + Ionic + TypeScript"]
  trabajador["Trabajador / administrador"] --> web["Web y panel privado · 4200<br/>Angular + ECharts"]
  movil -->|"HTTP /api · JSON y x-token"| proxy["Proxy de desarrollo de cada cliente"]
  web -->|"HTTP /api · JSON y x-token"| proxy
  proxy --> api["API compartida · 3030<br/>Node.js + Express"]
  api --> orm["Modelos y consultas<br/>Sequelize + pg"]
  orm --> db[("Postgres · Neon<br/>10 tablas")]
  api --> fotos["uploads<br/>Fotografías del catálogo"]
  movil --> motor["Motor propio WebGL2<br/>gl-matrix + GLSL + cargador OBJ"]
  motor --> estaticos["assets/motor<br/>OBJ, texturas y shaders"]
  fotos -->|"Foto usada como textura del pin"| motor
```

El proxy corresponde al arranque de desarrollo documentado. Preparado para publicarse, el reparto cambia:

```mermaid
flowchart TD
  visita["Cualquier persona"] --> vercel["Vercel · vercel.json"]
  vercel -->|"Pantallas, modelos y fotos"| ficheros["Ficheros de dist/mobile"]
  vercel -->|"/api"| funcion["api/index.js · Frankfurt<br/>Solo la API pública"]
  personal["Personal, en local"] --> completa["Panel y API completa"]
  funcion --> neon[("Postgres · Neon · Frankfurt")]
  completa --> neon
```

 Postgres guarda la referencia de la foto, mientras que el archivo se guarda en `uploads`. El navegador descarga los OBJ y shaders estáticos desde la app, y las fotos de producto mediante la API. El motor y Postgres no se comunican directamente.

## 4. Cómo circulan los datos

### Acceso y sesión

1. El formulario envía correo y contraseña a `POST /api/login`.
2. La API busca la cuenta y compara la contraseña con el hash bcrypt almacenado en `usuarios`.
3. Si coincide, devuelve un JWT y los datos de identidad necesarios para la sesión.
4. Los servicios de frontend envían el token vigente mediante la cabecera `x-token` en las peticiones protegidas. La API dispone también de renovación del token.

La cuenta demo es otra forma de entrar: `POST /api/demo` crea una cuenta `usuario` para esa visita, con una lista de ejemplo, y devuelve su token. Caduca a las 24 horas y la siguiente demo la borra. No tiene contraseña conocida ni entra por `/api/login`.

Las cuentas de aplicación (`usuario`, `admin`, `superAdmin`) son distintas de la cuenta de conexión de Postgres. El servidor comprueba el rol en cada ruta de administración y cada persona solo accede a su lista; los guards de la interfaz son una comodidad, no la protección.

### Del catálogo al mapa

Los servicios de Angular piden productos, lista, promociones y ubicaciones. La API obtiene las relaciones en Postgres y devuelve JSON. El drawer presenta las fichas y la lista; el motor crea los pines que corresponden a sus productos.

La ubicación no llega como coordenadas GPS o XYZ. Postgres guarda una referencia y una posición, por ejemplo `A` y `0`. El motor resuelve `A0` contra el índice del mueble definido en el código. Las 41 posiciones son A0–A9, B0–B9, C0–C9, D0–D9 y E0. La distribución y las transformaciones 3D pertenecen a la escena, no a una tabla de coordenadas.

El pin es el OBJ original, hijo de ese mueble, con la fotografía como textura. Al girar cambia su orientación de dibujo hacia la cámara, conservando el centro mundial. El pase visible y el de selección por color usan la misma transformación; tocarlo abre su ficha existente.

### De una compra marcada al panel web

```mermaid
sequenceDiagram
  actor Persona
  participant App as App Ionic / drawer
  participant API as API Express
  participant DB as Postgres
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

La app actual registra consultas, añadidos, eliminaciones, compras marcadas y tramos de uso. QR, secciones y localizaciones solo tienen cifras cuando existen registros históricos o importados. Los datos demo también cuentan; la tabla no contiene una marca que los separe automáticamente. Fórmulas y reglas completas en [ESTADISTICAS_WEB.txt](./estadisticas.txt).

## 5. Modelo de datos

| Tabla | Responsabilidad |
| --- | --- |
| `usuarios` | Identidad, correo, hash de contraseña, género y rol. `caduca`, solo en las cuentas demo. |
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

La regla de negocio permite como máximo una ubicación por producto y varios productos por ubicación. La API la valida al crear o cambiar la asignación. El diagrama representa las relaciones físicas del esquema.

El esquema SQL contiene diez tablas y nueve claves foráneas. `datos_contadores` se relaciona lógicamente con productos y usuarios mediante sus identificadores, pero esas columnas no tienen claves foráneas en el SQL. Por eso se representa por separado y pueden conservarse eventos de productos eliminados.

El SQL de instalación reconstruye la estructura a partir de modelos y peticiones; no es una copia de la antigua base universitaria. Su carga inicial incluye seis usuarios, 164 productos genéricos, cuarenta y una ubicaciones y datos demo de promociones, listas y actividad. Esos recuentos describen la importación inicial, no el estado actual de una base utilizada después. [Esquema SQL](../database/migraciones/001_esquema.sql) · [Manifiesto demo](../database/demo-manifest.json).

## 6. Nuestro flujo de trabajo

```mermaid
flowchart TD
  necesidad["Necesidad o fallo detectado"] --> diagnostico["Revisar el código y reproducir el problema"]
  diagnostico --> propuesta["Explicar diagnóstico, alcance y solución"]
  propuesta --> decision{"Aprobación del usuario"}
  decision -->|"Revisar alcance"| propuesta
  decision -->|"Aprobado"| implementar["Trabajar un paso en una rama feature/"]
  implementar --> verificar["Tipos, lint, build y pruebas pertinentes"]
  verificar --> correcto{"Resultado correcto"}
  correcto -->|"Corregir"| implementar
  correcto -->|"Sí"| documentar["Mostrar código y motivos<br/>Actualizar README y guardar evidencia"]
  documentar --> revision["Revisión y prueba del usuario"]
  revision --> permiso{"Autorización expresa de commit / push"}
  permiso -->|"Ajustar"| implementar
  permiso -->|"Autorizado"| commit["Un commit por paso"]
  commit --> push["Un push por fase"]
  push --> siguiente["Comprobar sincronización y pasar al siguiente bloque"]
```

Se conserva lo que ya funciona. Los cambios de alcance se consultan antes de aplicarlos. Las peticiones obsoletas, los fallos de red y la limpieza de recursos forman parte de la revisión cuando afectan al bloque.

Las pruebas nuevas se crean como archivos temporales y se eliminan después, por la preferencia acordada; sus resultados quedan en la documentación. Las pruebas sobre datos se aíslan en una base temporal o interceptan las escrituras cuando solo se necesita comprobar la interfaz. No se publica automáticamente tras implementar: el usuario autoriza guardar y subir, y puede autorizar ambas acciones en momentos distintos.

La etiqueta `original-abp-2024` conserva la referencia histórica revisada para publicación. El desarrollo se hace en ramas `feature/` y termina en `main`; `local` es la rama donde se hizo la recuperación. La copia pública mantiene autores y relaciones históricas, con hashes distintos después de retirar credenciales. El espejo privado conserva el original exacto.


## 7. Pilas de productos en el motor

La API devuelve cada producto con su ubicación. El gestor agrupa los artículos de la lista por ID de ubicación y crea sus fotos como mallas OBJ ancladas al mueble. Los IDs de selección del motor son independientes de los IDs reales del catálogo.

El catálogo actual tiene cuatro productos por ubicación. Son 164 para las 41 posiciones. Los nombres, precios, nutrición e imágenes son ilustrativos. La marca obligatoria utiliza el valor «Sin marca», compatible con los formularios existentes.

Con un producto se muestra su foto. Con varios hay hasta tres capas rectas, separadas cuatro píxeles por capa, y un contador de productos distintos. La portada es el primero añadido: el orden se reserva antes de esperar a la API y al recargar se reconstruye por el ID de la línea de compra.

Abrir la pila muestra todos los productos juntos en una cuadrícula ajustada al espacio y convierte el contador en X. Mientras permanece abierta se bloquean rueda, giro, desplazamiento y pellizco. Cerrar recupera la navegación; elegir una foto abre la ficha existente. Las máscaras de comprado se aplican por producto al desplegar.

Las ilustraciones del catálogo son SVG locales de 256×256, con alimentos/envases neutros y sin logotipos comerciales. Frutas y verduras utilizan siluetas, tallos, hojas y cortes distintos; las familias de productos tienen colores y envases diferenciados. Se generan desde scripts/generar-catalogo-demo.cjs y se sirven mediante las rutas de imágenes existentes. La lista del usuario de trabajo se ha vaciado para añadir artículos manualmente. MotorComponent pasa al contexto una función basada en NgZone.runOutsideAngular; las mallas la utilizan para iniciar su RAF. Así el dibujo no activa revisiones continuas de toda la interfaz. Los eventos que seleccionan productos y actualizan el drawer permanecen dentro de Angular. Las medidas y las consultas de detalle todavía duplicadas se documentan en cambios.md y pruebas.md.

Los recursos se reutilizan, las mallas ocultas pausan su RAF y las respuestas tardías se descartan al cerrar o eliminar. Se conserva el centro mundial del pin; las fotos miran a cámara mediante su matriz de dibujo. El relleno genérico contiene 1.851 figuras y 26.168 triángulos en un OBJ y un atlas de 512×512; no representa unidades reales del stock.

La búsqueda del drawer mantiene su consulta y resultados al añadir o consultar productos. Cerrar una ficha vuelve al modo que ya estaba activo. La X de «Cerrar búsqueda» cancela la consulta, limpia el estado y devuelve a Tu Lista; los eventos de entrada tardíos se ignoran mientras el modo de búsqueda está desactivado.

## 8. Alcance y presentación

La entrega es una demo local de navegador. La analítica mide los eventos guardados por la app; el interés de una zona se infiere de productos y ubicaciones. No se ha validado la maqueta contra un supermercado físico. Las cuentas y estadísticas del servidor universitario no se han recuperado; los datos son ilustrativos.

Los proyectos nativos originales se conservan. Por decisión del usuario, pruebas en teléfono físico y nuevas builds nativas quedan fuera del cierre. OVH, Prometheus, chatbot y dominio también quedan fuera. El dataset público conserva su ficha y buscador incompletos; su listado y exportaciones sí funcionan. El servidor aplica los permisos desde el núcleo 55.

Texto de referencia para el portfolio:

> Proyecto académico desarrollado en equipo para localizar productos mediante un supermercado 3D y organizar una lista de compra. Participación transversal en la app Ionic/Angular, el panel web, la API y los datos. En su recuperación posterior se reconstruyó el entorno local con Postgres y se trabajó en la estabilidad y presentación del motor WebGL, la navegación, la sincronización de listas y las estadísticas de interacción del panel.
