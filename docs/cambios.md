# Cambios y motivos

Registro consolidado de la recuperación · 07/12/2026 · rama local.

El historial original se conserva en main y en sus ramas. La recuperación agrupa los núcleos 1–52 en el registro siguiente; el núcleo 51 organiza la entrega y el 52 sustituye su catálogo de demostración. Los informes detallados, diffs y capturas anteriores a la limpieza siguen recuperables desde el commit efff0c3e. Las cifras mencionadas en el registro corresponden a su etapa; el estado final está en [pruebas.md](./pruebas.md).

## Resultado por área

| Área | Problema y solución |
| --- | --- |
| Entorno y datos | El servidor universitario dejó de estar disponible. Se reconstruyeron diez tablas y datos demo, configuración local, proxies y comandos de preparación/arranque. |
| Acceso | Se revisaron registro, verificación de contraseña, errores y sesión para entrar con cuentas propias además de las demo. |
| Motor | Se corrigieron cargas, matrices, liberación y reutilización de recursos. Se ajustaron encuadre, iluminación, modelos, giro y zoom hacia el cursor. |
| App | Se estabilizó el drawer y se ordenaron lista, comprado, búsqueda, favoritos, acceso y salida con una apariencia clara coherente. |
| Ubicaciones | Se permite editar la asignación desde el producto, con máximo una ubicación por producto y varios productos por hueco. |
| Pilas | Las fotos se agrupan por hueco, con reborde compacto, orden de alta, despliegue completo, cierre y bloqueo temporal del mapa. |
| Estadísticas | Se sustituyeron cálculos dispersos por agregados del servidor y una presentación consistente de periodos, eventos, usuarios, tiempos y zonas. |
| Promociones | El campo sin conectar pasa a buscar en MariaDB antes de paginar; el total y los estados responden a la vista activa. |
| Tests web | La raíz comprueba el RouterOutlet actual; DatosComponent dispone de HTTP y router de pruebas. Los cuatro tests existentes pasan. |

## Registro por núcleo

| Núcleo | Apartado | Cambios principales de esa etapa |
| --- | --- | --- |
| 1 | API y base de datos (24/11/2026) | Incorporado el esquema MariaDB de 10 tablas y los datos de demostración ya preparados. Recuperadas las consultas estadísticas que ya utiliza la web: rankings por producto, series por fecha, consultas sin rango y filtro inclusivo del último día. |
| 2 | Web Angular (24/11/2026) | Conservadas las pantallas y el diseño; conectados los entornos y el proxy a la API local. Recuperados los cambios de listado estadístico (se asignaba en lugar de comparar), los rankings con menos de siete resultados, las medias y las peticiones que enviaban IDs inexistentes. Los porcentajes sin periodo previo ya no muestran infinito. |
| 3 | Aplicación Ionic y mapa (24/11/2026) | Conectados ambos entornos de Ionic y las fotos del motor a la API local; conservados el diseño y los recursos originales del supermercado. Corregidos los métodos existentes de pines: conservan el estado comprado al recargar, desmarcan correctamente, eliminan solo los pines previstos y mantienen las estanterías. Los productos sin ubicación válida no interrumpen la carga del mapa. |
| 4 | Preparación y arranque local (24/11/2026) | Incorporados comandos raíz: `setup`, `start`, arranques individuales, builds y verificación de API. Se usa el Node/npm instalado; no se descarga Node portable ni se inicia/importa MariaDB automáticamente. `setup` instala las dependencias fijadas, genera configuración y JWT solo si falta el fichero y conserva la configuración ya existente. El ejemplo usa MariaDB externa en 3306. |
| 5 | Bocetos del aspecto del motor 3D (24/11/2026) | Preparadas tres referencias visuales en docs/bocetos-mapa: mejora sobre la captura del motor actual, maqueta 3D más detallada y ejemplo vectorial con la misma skill del escritorio del portafolio. Entregadas imágenes PNG y un SVG real para la referencia vectorial. Comprobadas apertura del SVG como imagen y validez XML. |
| 6 | Despliegue de MariaDB local (25/11/2026) | Importado `database/m4rket_local.sql` en el MariaDB 10.4.32 de XAMPP, puerto 3306: 10 tablas InnoDB, 9 claves foráneas, 6 usuarios, 16 productos y 41 ubicaciones, además de promociones, listas y estadísticas demo. Creada la cuenta de conexión `m4rket_app` con permisos SELECT, INSERT, UPDATE y DELETE solo sobre `m4rket_local`. La API ya utiliza esa cuenta y el puerto 3306. |
| 7 | Histórico original y remoto personal (25/11/2026) | Comprobadas las 21 ramas del espejo original y su integridad; `main` de la copia de trabajo coincide con el original, sin incorporar la recuperación. Configurado `origin` con `https://github.com/martiinfiierro2/m4rket.git` y conservado el acceso al espejo como `espejo-local`. En el espejo, `personal` identifica el destino de publicación. |
| 8 | Copia histórica preparada para publicación pública (25/11/2026) | Preparada una copia aislada para publicar el proyecto como referencia de portafolio. El espejo y la copia de recuperación originales permanecen guardados localmente. Conservados los 504 commits anteriores: 492 del original y 12 de recuperación/documentación. Verificados sus autores, fechas, mensajes y relaciones entre padres, además de las 21 ramas originales y `local`. Esta nota se añade como un commit posterior. |
| 9 | Rama de recuperación llamada local (25/11/2026) | La recuperación se continúa en la rama `local`, separada de `main`, con seguimiento de `origin/local`. Se publican también las 21 ramas históricas de la copia revisada. `local` es una rama de Git; el nombre de la carpeta donde se guardan los archivos en el ordenador es independiente. GitHub muestra los archivos directamente en cada rama, sin una carpeta contenedora `local`. |
| 10 | Proyecto directamente en Github/m4rket (26/11/2026) | Movido el repositorio completo a `Github/m4rket`, con la rama `local` y seguimiento de `origin/local`. Eliminada la subcarpeta contenedora anterior. Conservado el espejo original íntegro dentro de `.git/respaldo-original.git`, como archivo privado, y actualizada su referencia `espejo-local`. Reparadas las rutas de las herramientas auxiliares y del entorno MariaDB anterior. |
| 11 | Acceso de la API a MariaDB (27/11/2026) | Localizado el fallo de consultas: MariaDB rechazaba la cuenta de conexión `m4rket_app`, que no existía. La API y los dos clientes estaban arrancados y sus proxies funcionaban. Restaurada la cuenta para localhost y 127.0.0.1, reutilizando la contraseña privada existente, con SELECT, INSERT, UPDATE y DELETE solo sobre `m4rket_local`. Conservada la configuración de la API y su JWT. |
| 12 | Registro de usuarios en Ionic y enlace 4AM (27/11/2026) | Reproducido el rechazo del registro en el puerto 4201: el selector podía enviar el género vacío y el formulario no mostraba el motivo del error. Seleccionar expresamente un género permitía crear la cuenta. Corregido el formulario existente: opción inicial explícita, valores de género coherentes con el modelo, validación antes de enviar, aviso de error y bloqueo de envíos repetidos mientras se tramita el alta. Se conserva el acceso automático a la app después del registro y el rol de usuario. |
| 13 | Bocetos de app, web y administración (27/11/2026) | Preparados ocho bocetos PNG independientes en docs/bocetos-redisenio: mapa 3D, alternativa con acabado vectorial, lista y ficha de producto; dos secciones de la web pública; estadísticas y stock del panel de empleados. Aplicados criterios de diseño de Impeccable, imagegen-frontend-mobile e imagegen-frontend-web. Una identidad marfil/pino/salvia, jerarquía tipográfica más clara, fotos del catálogo y el motor tridimensional como elemento principal. |
| 14 | Diagnóstico fullstack y plan de mejoras (28/11/2026) | Revisados API, MariaDB, app Ionic, motor y web Angular, conservando el código. Entregados diagnóstico completo y evidencia, con enlaces a los ocho bocetos y a las referencias 3D anteriores. Comprobados catálogo directo y proxies; builds de producción correctos; 61 comprobaciones API, 16 imágenes, 12 del recorrido móvil y 13 del recorrido web sobre una base temporal independiente. |
| 15 | Carga de imágenes del motor 3D (30/11/2026) | Corregida la secuencia descarga → decodificación → subida a WebGL. Las texturas se reutilizan por recurso, se descarga con la sesión vigente y se pueden reintentar errores de red o imágenes dañadas. Evitados los bucles de dibujo adicionales al recorrer de nuevo una malla. Al eliminarla se cancelan sus callbacks y se liberan sus recursos; una imagen tardía no la vuelve a activar. Las fotografías usan filtrado lineal y bordes sin repetición. |
| 16 | Estructuras del motor corregidas (30/11/2026) | Corregidos los cinco puntos del diagnóstico: parada y causa visible cuando falla el arranque, espera completa de la escena, reutilización de buffers, liberación al salir y selección táctil con escala correcta. Las cargas concurrentes de fotos/shaders se comparten; las mallas conservan instancias separadas. Los fallos no se registran como recursos cargados y las respuestas de escenas cerradas se descartan. |
| 17 | Pantalla de carga minimalista con estantería (30/11/2026) | El commit anterior del motor, `78afcc6c`, ya está publicado en `origin/local` por autorización del usuario. La publicación de esta ampliación está autorizada por el usuario. Implementado el boceto aprobado de carga con estantería, a petición del usuario: «créamelo en código así lo arranco y lo pruebo». Se conservan las notas y variantes del boceto. |
| 18 | Login móvil con cuentas registradas (30/11/2026) | La API ya autentica cualquier cuenta registrada mediante correo y bcrypt; no había una limitación a cuentas demo. Corregidos los defectos del formulario: errores silenciosos, espera terminada antes de la respuesta, checkbox mal inicializado y persistencia del token de una sesión anterior. El login recorta solo el contorno del correo, conserva la contraseña exacta, evita envíos repetidos y muestra el motivo del rechazo o del fallo de conexión. La sesión resultante utiliza la identidad devuelta por la API; se conserva el comportamiento del recuerdo del correo y el aspecto existente. |
| 19 | Optimización del drawer existente (01/12/2026) | Publicados antes de este trabajo los bloques revisados de carga (`94febe5f`) y login (`07af1dcb`) en `origin/local`, por autorización expresa. Corregidos el arrastre desde su punto de partida, la coherencia de las tres posiciones y la adaptación al viewport. El tirador permite gesto y teclado, el contenido mantiene su scroll y se respeta movimiento reducido. La animación se puede interrumpir y solo desplaza transform. |
| 20 | Home: lista, temporizador y cierre de sesión (01/12/2026) | Publicado el commit del drawer `c37f203d` en `origin/local`, por autorización expresa antes de empezar esta optimización. Retirada la carga auxiliar de lista/fichas de Home al entrar. El drawer sincroniza también su lista y los contadores de Home; el arranque realiza las dos lecturas necesarias del drawer y del motor. Los métodos antiguos se conservan. |
| 21 | Marco móvil y canvas adaptable (02/12/2026) | App centrada en ordenador con un máximo de 430 px; ancho completo en dispositivos táctiles. Drawer, controles y carga quedan contenidos en ese marco, respetando la interfaz existente. Canvas adaptado al área disponible entre las acciones y el drawer, con resolución limitada a densidad 2. Observador y listener liberados al cerrar la escena. |
| 22 | Cámara estable, giro central y cálculo de muebles (02/12/2026) | Medido con Playwright CLI: en 390 × 844, el ancho visible pasa de 78,5 % a 86,6 % del área del mapa y el alto de 24,0 % a 44,9 %. Corregido el centro inicial, antes 64,4 px por encima del centro del área. Cámara calculada para toda la órbita y los pines reales, con inclinación de 35° y campo de visión de 45°. El giro mantiene cámara y proyección estables; el zoom/desplazamiento manuales se conservan. |
| 23 | Mobiliario 3D y texturas aprobados (02/12/2026) | Sustituidos los nueve OBJ activos por los modelos aprobados: estanterías, mueble doble, armario, frutero, frigorífico, mostrador, pantalla, puerta y suelo. Incluyen baldas, huecos, cantos biselados, normales y UV. Añadidos dos PNG originales de 512 × 512 y dos MTL con rutas relativas. El atlas aporta marfil, salvia, verde y madera; el suelo usa baldosa cálida. No se añaden alimentos ni decoración. |
| 24 | Color e iluminación del supermercado (02/12/2026) | Publicado primero el núcleo 23 en origin/local, commit `0aee1027`, por petición expresa del usuario. Corregida la matriz de normales: se transforma con la inversa transpuesta del modelo y se envía al shader. La luz y las normales se calculan en el mismo espacio mundial; se conservan la cámara, la proyección, el pivote, la distribución y la geometría aprobados. |
| 25 | Giro directo del supermercado (02/12/2026) | Publicado primero el núcleo 24 de iluminación en origin/local, commit `4691677c`, por autorización expresa. Las luces, los materiales y los OBJ aprobados se conservan. Un dedo o botón izquierdo del ratón: arrastre horizontal para girar 360° sin bloqueo y vertical para inclinar entre 25° y 70°. Se conserva la vista inicial de 35° y no se permite pasar debajo del suelo ni volcar el mapa. Sin inercia ni animaciones añadidas: el mapa sigue el gesto. |
| 26 | Disposición de la app con los estilos existentes (02/12/2026) | Aplicada la disposición de los bocetos manteniendo los componentes actuales. Cabecera con menú y contador originales más la marca ya existente; buscador y cierre de sesión fuera del drawer, en la parte superior. El menú se coloca por encima del buscador para conservar el acceso a sus acciones. El panel inferior arranca recogido y conserva las tres posiciones. Su posición superior respeta el buscador y su altura coincide con el área visible, de modo que el último producto se puede alcanzar mediante scroll. Se recalculan sus límites al cambiar el tamaño de pantalla, el viewport visible o la altura del buscador; el observador se libera al destruir el componente. |
| 27 | Acabado visual y supermercado de tamaño estable (02/12/2026) | Aplicado el aspecto del boceto principal a la vista móvil existente: marfil, pino y salvia; cabecera, cesta, buscador, panel, productos y ficha coherentes, en una única apariencia clara. Conservados los contenidos y las acciones existentes, con fotografías originales de producto. Cámara inicial de 45° y zoom 0,62 para una vista más oblicua y cercana. El drawer se superpone al supermercado: moverlo ya no reduce el canvas ni recalcula su cámara. En 390 × 844 conserva 390 × 504 px y matrices idénticas en las tres posiciones y durante el arrastre. Un cambio real de viewport sigue ajustando el encuadre. |
| 28 | Máscara verde de productos comprados (02/12/2026) | Los pines comprados del supermercado llevan una máscara verde #429c62 al 55 % sobre todo el recuadro, incluido el fondo blanco. Las transparencias del PNG se componen sobre blanco antes de teñirlas. Se añade un contorno verde pino y una insignia de verificación blanca para distinguir los comprados por color y forma. Desmarcar recupera los colores y la transparencia originales; los productos ya comprados recuperan la máscara al cargar la lista. TNodo propaga su estado existente a la malla, Malla lo envía al shader y fragmentShader dibuja el filtro, el contorno y la marca solo en las fotografías compradas. No se sustituyen imágenes ni se añaden descargas, objetos o pases de dibujo. |
| 29 | Documentación de la estructura móvil y enlaces (03/12/2026) | Documentadas las responsabilidades de `core`, `features/auth`, `features/supermercado`, su motor separado en escena/entidades/renderizado/recursos y los layouts de `shared`. Añadidos el árbol resumido al README y el mapa completo de los 54 archivos reubicados a la guía. Documentada la unificación de los entornos duplicados y la conservación de los estilos estándar de Ionic y las rutas de imágenes, modelos, texturas y shaders. |
| 30 | Pendientes primero y comprados identificados en la lista (03/12/2026) | La lista del drawer muestra primero los pendientes y al final los comprados, conservando el orden de la API dentro de cada grupo. Se ordena solo productosLista después de aplicar los estados; no cambia el orden persistido ni se añaden peticiones. Los comprados llevan fondo verde suave y nombre tachado, sin tick junto a «Comprado». Foto y precio se mantienen legibles; conservan ficha, cantidades, eliminación y desmarcado. Las etiquetas accesibles indican la acción y el estado del botón. |
| 31 | Entrada y selección del buscador móvil (03/12/2026) | Al tocar el buscador se oculta inmediatamente la compra y aparece la búsqueda. Sin texto muestra una indicación para escribir; no se consulta una cadena vacía ni se anuncia un resultado vacío antes de buscar. Enlazado el campo a la variable existente: seleccionar un producto limpia el texto, cancela la búsqueda y libera el foco para cerrar el teclado. «Cancelar» recupera la lista; borrar manualmente mantiene el buscador abierto. |
| 32 | Recuperación de favoritos en el buscador (03/12/2026) | Al abrir el buscador sin texto aparecen «Búsquedas favoritas»; al escribir se sustituyen por resultados y al borrar reaparecen. «Cancelar» recupera la lista de compra. Reutilizados los favoritos conservados: hasta cinco productos más buscados por el usuario en los últimos 30 días. Se conserva la carga existente y no se añaden consultas al abrir el buscador. |
| 33 | Acceso y registro coherentes; salida al final del menú (03/12/2026) | Movido «Cerrar sesión» al final del menú hamburguesa, con separación y rojo sutil. Reutiliza el método existente: guarda el tiempo, limpia ambas sesiones y vuelve al acceso. El buscador ocupa el ancho liberado. Login y registro usan marfil, pino y salvia, con logotipo y fotografía originales. Etiquetas visibles, foco, errores y estados de espera; formularios desplazables y controles de 50 px. Una única apariencia clara. |
| 34 | Estadísticas completas del panel web (03/12/2026) | Añadido GET /api/estadisticas con los contadores existentes, sin cambiar el contrato de /api/contadores. Totales, usuarios, tiempos, rankings y zonas usan la misma instantánea de MariaDB. Corregidos periodos inclusivos y comparación anterior de igual duración, tendencias sin base, medias ponderadas, fechas visibles y series diarias con ceros. Filtros de 7/30/365 días y fechas personalizadas hasta 366 días. |
| 35 | Estilo privado coherente con la app (03/12/2026) | Panel posterior al acceso en marfil, pino y salvia: navegación, tablas de stock/promociones/ubicaciones/cuentas y formularios. Logo original, foco visible, controles cómodos y salida en rojo suave; apariencia clara. Tema compartido limitado a admin-shell y un archivo específico para formularios. Menú compacto conservado y navegación horizontal en pantallas estrechas. Se mantienen campos, pasos, acciones y roles. |
| 36 | Recuperación del acceso local (03/12/2026) | El login devolvía 400/errorLogin por ER_DBACCESS_DENIED_ERROR: mysql.db tenía de nuevo corrupción Aria (checksum), y m4rket_app no podía abrir m4rket_local. La cuenta superadmin y su contraseña demo eran correctas. Guardado un respaldo privado de los archivos de permisos y de las seis cuentas. Ensayada la reparación sobre una copia y repetido el procedimiento autorizado. Descartadas dos filas ilegibles; su contenido exacto no pudo recuperarse. Repuestos los permisos conocidos SELECT/INSERT/UPDATE/DELETE sobre m4rket_local para m4rket_app en localhost y 127.0.0.1. |
| 37 | Prueba visual de productos en los lineales (04/12/2026) | Rellenados los 41 muebles con 1851 figuras de cajas, latas, botellas, bricks y fruta. Envases genéricos: no representan inventario ni sustituyen las fotos/pines de la lista. Un solo OBJ agrupado y un atlas local de 512 × 512: una malla y una llamada de dibujo adicionales. 26168 triángulos añadidos; 53692 vértices, dentro del límite de 16 bits. Generador reproducible desde las transformaciones actuales de los muebles, sin dependencias nuevas. |
| 38 | Muebles y fotos mayores; frigoríficos hacia dentro (04/12/2026) | Aumentados altura y profundidad de los 41 muebles un 15 %, conservando longitud, centros y orden de las ubicaciones. Los cuatro frigoríficos giran -90° hacia el centro; sin solapes entre muebles. Fotografías un 25 % mayores, conservando proporción, orientación y posición horizontal. Compensado el escalado no uniforme del padre y su giro con una matriz local; elevadas las fotos para dejar libre la balda. Reserva de encuadre y dibujo comparten esa misma transformación. |
| 39 | Vista inicial frontal y zoom hacia el ratón (04/12/2026) | Vista inicial según la referencia: giro 0°, inclinación 25° y zoom 0.58. Se conservan el encuadre adaptable, los muebles y las fotos ampliados, el relleno y los frigoríficos hacia el interior. La rueda ancla el punto bajo el cursor compensando el centro de proyección. Coordenadas relativas al canvas real; mismo cálculo para dibujo y selección por color. Se mantienen paso, límites y comportamiento del pellizco. Sin mallas, polígonos, texturas o dependencias adicionales. |
| 40 | Alimentos mayores y recorrido de navegación (04/12/2026) | Envases un 8 % mayores y fruta un 12 % mayor, con bases y centros conservados. Regenerado el OBJ con las mismas 1.851 figuras, 26.168 triángulos, malla y atlas; vértices dentro de las baldas y fotos por encima del relleno en las 41 ubicaciones. El código de navegación, la vista inicial y los controles permanecen idénticos. Recorrido con rueda real, giro izquierdo, desplazamiento derecho, selección, drawer, gestos táctiles simulados, cancelación, cuatro tamaños y ciclo de salida/reentrada de Ionic. |
| 41 | Fotos OBJ mayores y siempre de frente (04/12/2026) | Conservados los OBJ originales como hijos de los muebles. Fotos un 60 % mayores respecto al bloque anterior (factor 1.25 → 2), con la altura compensada para quedar sobre las baldas. La matriz de dibujo gira la foto alrededor de su centro mundial para mirar a la cámara. El nodo y el anclaje permanecen fijos; sin tarjetas HTML, líneas o recolocación en pantalla. El mismo cálculo se aplica a la selección por color. |
| 42 | Gestión de ubicaciones desde productos y catálogo (04/12/2026) | Recuperado GET /todasUbicaciones y el selector completo; editor compartido para añadir, cambiar y retirar asignaciones desde lista, ficha y edición del producto. Admite productos distintos en el mismo hueco y rechaza duplicados del mismo producto. Catálogo con búsqueda por referencia/hueco, paginación de diez registros, borrador separado, guardado real mediante PUT, cancelación correcta y productos asociados visibles. Alta y eliminación confirmadas; errores y reintento. |
| 43 | Pulido visual de ubicaciones y asignaciones (04/12/2026) | Pulidos catálogo, editor compartido, alta y accesos desde productos/ficha/edición con la paleta clara existente. Mejorados jerarquía, alineación, referencias, controles y estados. Editor con cabecera de cierre fija y contenido desplazable; columnas en escritorio y distribución vertical en móvil. Tabla adaptada a filas con etiquetas en pantallas estrechas. |
| 44 | Ubicación única y ajustes del panel (04/12/2026) | Cada producto puede tener una sola ubicación; varios productos pueden compartirla. API con validación por producto y transacción para altas simultáneas. Cambio sobre la asignación existente; esquema y datos conservados. Ubicación compacta solo en el primer paso de Editar producto. Editor de una columna; al guardar correctamente cierra y actualiza la vista. Los errores conservan el borrador. |
| 45 | Testing general del estado publicado (05/12/2026) | Compilaciones web/móvil correctas. API: 101 comprobaciones y 16 imágenes correctas. Tests existentes: móvil 35/35 y web 2/4. Navegador: app móvil 53/53 y web 42/43. Probados motor, drawer, compra, registro/login, ubicaciones, estadísticas, roles y exportaciones; datos de CSV/XLSX verificados. |
| 46 | Pilas de productos por ubicación en el motor (07/12/2026) | Implementada la guía: un producto conserva su tarjeta; varios en un hueco forman una pila OBJ con contador de productos distintos. Tocar despliega; elegir abre la ficha existente y recoge. Fondo, otra pila y Escape cierran. Hasta tres capas cerradas, páginas de hasta cuatro fotos en móvil/seis en escritorio, controles 3D y distribución dentro del espacio visible. Nodos anclados al mueble; fotos siempre mirando a cámara. Picking separado del ID real de producto. |
| 47 | Lote de ocho productos para probar las pilas (07/12/2026) | Cuatro imágenes nuevas generadas con imagegen y cuatro fotos recuperadas. Ocho productos identificados como PRUEBA PILAS, todos en B5, en la cuenta habitual y en la demo. Dos comprados y arroz con cantidad dos para comprobar la diferencia entre productos y unidades. Conservados los tres artículos anteriores de la cuenta habitual y los productos originales. Comprobadas las dos páginas y las cuatro imágenes nuevas: ocho verificaciones correctas, sin errores JavaScript/WebGL. Sin cambios de lógica. |
| 48 | Pilas visibles, sin páginas y mapa fijo al desplegar (07/12/2026) | Capas cerradas más separadas, con leves giros y borde salvia. Al abrir aparecen todos los productos juntos en una cuadrícula adaptada al espacio, sin flechas ni páginas. El contador se transforma en una X de 44 px para cerrar. Rueda, giro, desplazamiento y pellizco quedan bloqueados mientras la pila está abierta; vuelven a funcionar al cerrarla. Selección de producto, fondo y Escape conservan su comportamiento. |
| 49 | Pila compacta y portada por orden de alta (07/12/2026) | Tarjetas rectas y alineadas, con 4 px de reborde por capa y como máximo 8 px de extensión. Contador más próximo a la pila. La portada y el despliegue respetan el orden en que se añaden los productos; las respuestas de la API no lo alteran. Al recargar se reconstruye por el ID de la línea de compra. Eliminar y volver a añadir coloca el producto al final. |
| 50 | Buscador de promociones y tests web (07/12/2026) | Búsqueda por nombre en Promociones y Tipos, aplicada en MariaDB antes de paginar. Total filtrado, regreso al inicio al buscar/cambiar de modo, caracteres literales y cancelación de consultas anteriores. Estados de carga, vacío y error/reintento con los estilos existentes. Corregidos los dos specs existentes: RouterOutlet real en AppComponent y HTTP/router de pruebas en DatosComponent. Se conservan estos archivos; el spec adicional de regresión se retira. |
| 51 | Organización y cierre local (07/12/2026) | Documentación consolidada, ocho bocetos seleccionados, diez capturas actuales, eliminación de 3189 archivos redundantes y reglas de Git para salidas regenerables. Conservados el código activo, datos, fotos, plataformas nativas y licencias. Commit y push autorizados por el usuario. |

La decisión final excluye pruebas en teléfono físico y nuevas builds nativas: el objetivo es una demostración local para el portfolio. Los nuevos tests de regresión fueron temporales y se retiraron tras ejecutarlos; se conservan corregidos los specs que ya existían.


## Núcleo 52 — Catálogo genérico: cuatro productos por ubicación (07/12/2026)

Estado: aplicado en local y documentado; publicación autorizada por el usuario en la rama **local**.

- Sustituidos los 24 productos anteriores por 160 nuevos, cuatro en cada una de las 40 ubicaciones actuales. Se conserva la baja de A1. La lista personal y la demo contienen los 160 artículos nuevos, con cantidad uno y pendientes, por petición del usuario.
- Nombres genéricos, campo obligatorio marca con «Sin marca» e ilustraciones SVG propias de 256×256 sin logotipos. Fruta/verdura delante, despensa en lineales, bebidas y refrigerados en los muebles del fondo.
- Generador reproducible en scripts/generar-catalogo-demo.cjs. El SQL inicial y el manifiesto pasan a 164 productos para sus 41 posiciones; sustituir-catalogo.sql adapta el conjunto a las ubicaciones existentes al ejecutar la sustitución. Se retira el lote antiguo demo-pilas.sql.
- Respaldo privado de las diez tablas antes de sustituir y archivo de las 21 fotos antiguas en .local/respaldos-catalogo. Conservados usuarios, ubicaciones, campañas e historial estadístico. Las relaciones de los productos retirados se eliminan por las claves foráneas; los intervalos de tiempo conservan sus datos y quedan sin la referencia a la línea retirada.
- El historial anterior sigue asociado a los IDs retirados y el panel puede mostrar «Producto eliminado». No se atribuyen interacciones antiguas a productos nuevos ni se inventa actividad para ellos.
- 25 comprobaciones SQL en una base aislada, incluidas importación/reimportación y rollback exacto de las diez tablas; 164 imágenes validadas como XML, imagen y textura WebGL; 54 comprobaciones de navegador, incluidas las 40 pilas. Sin cambios en métodos de la app/API ni dependencias nuevas.
- Primera carga observada con los 160 artículos: 46.6 s. Mediana de intervalo de frame en esta prueba de Chrome: 16.7 ms. Son mediciones locales de esta sesión; no un ensayo en teléfono físico. Capturas actuales sustituidas conservando las carpetas organizadas.


## Núcleo 53 — Rendimiento del motor, lista vacía e imágenes legibles (07/12/2026)

Estado: corrección autorizada, aplicada y verificada; publicación autorizada por el usuario en la rama **local**.

- Vaciada exclusivamente la lista del usuario de trabajo: 156 filas retiradas, cero restantes y respaldo privado en .local/respaldos-lista. Catálogo de 160 productos y listas de los otros usuarios conservados por comparación de hashes antes/después.
- Diagnóstico: cada malla iniciaba su propio requestAnimationFrame (RAF) dentro de Angular. Cada callback activaba revisiones de la vista, incluida la lista completa, aunque solo cambiara el dibujo WebGL. Con 160 artículos se observaron 2544 emisiones de estabilidad por segundo en reposo.
- Corrección en tres archivos del motor: MotorComponent inyecta NgZone y pasa una función a TMotorTAG; Malla la utiliza para programar el primer RAF fuera de Angular. Los siguientes frames heredan esa zona. Se mantienen los bucles, cancelación, pausa de mallas ocultas y eventos de interfaz existentes. No se modifican cámara, navegación, API ni dependencias. El parámetro del contexto es opcional, conservando su uso sin Angular.
- Adaptadas las tres construcciones manuales de MotorComponent en el spec ya existente MotorEstructuras.spec.ts para proporcionar NgZone. No se añaden archivos de prueba permanentes. La regresión adicional del RAF fue temporal y se retiró después de pasar.

| Artículos de la lista | Carga antes | Carga con el código corregido | Consultas de detalle |
| --- | --- | --- | --- |
| 0 | 2.58 s | 2.24 s | 0 |
| 7 | 2.49 s | 2.49 s | 14 |
| 160 | 44.94 s | 9.83 s | 320 |

Mediciones locales en Chrome, viewport de 390×844, usando límites de respuesta de lista solo en el navegador; ninguna escritura de las pruebas llega a la base. No se evalúa un teléfono físico ni se promete un tiempo fijo. Las imágenes se pulieron entre el antes y el después, por lo que las cifras son orientativas. La corrección del mecanismo se verifica de forma independiente: cero RAF de mallas dentro de Angular y cero emisiones de estabilidad por renderizado en los tres tamaños, frente a miles antes. Una simulación previa exclusivamente de navegador había dado 9.75 s con 160 artículos; la medida final de 9.83 s usa el código del proyecto y un navegador nuevo, sin ese interceptor.

Drawer y motor aún consultan por separado el detalle de cada producto: dos consultas por artículo. El cambio actual elimina las revisiones innecesarias de interfaz; reutilizar esas lecturas y unificar los RAF son posibles optimizaciones posteriores, no aplicadas en este bloque.

Código de la corrección:

```ts
// MotorComponent: servicio inyectado y creación del contexto.
private zona: NgZone,
const contexto = new TMotorTAG(tarea => this.zona.runOutsideAngular(tarea));

// TMotorTAG: permite ejecutar el inicio sin acoplar el motor a Angular.
constructor(public readonly fueraDeAngular?: (tarea: () => void) => void) {
    this.gestorRecursos = new TGestorRecursos(this);
}

// Malla.iniciarBucle(): los siguientes RAF conservan esta zona.
const iniciar = () => { this.frameId = requestAnimationFrame(draw); };
if (this.contexto.fueraDeAngular) this.contexto.fueraDeAngular(iniciar);
else iniciar();
```

- Pulidos los SVG del catálogo: manzana de silueta más alta con tallo/hoja y corte de pulpa clara; tomate más ancho con cáliz estrellado y corte con semillas. Mejoradas las otras frutas y verduras, pan, galletas, bollería, chocolates y quesos; colores por familia, cajas/latas/tarrinas diferenciadas e ilustraciones mayores. Se conservan nombres, precios, nutrición, IDs, ubicaciones y ausencia de marcas.
- El generador sigue siendo scripts/generar-catalogo-demo.cjs; solo se regeneran las imágenes. 164 SVG comprobados como XML, imagen de 256×256 y textura WebGL. Detector aplicado una vez, sin hallazgos.
- Compilación de producción móvil correcta y 36/36 tests: los 35 existentes y una regresión temporal que comprueba el inicio, pausa, reanudación fuera de Angular y cancelación del RAF. 16 comprobaciones de navegador correctas, incluidas apertura/X de pila con clic real, selección que actualiza la ficha Angular, bloqueo del mapa al desplegar, zoom/giro/desplazamiento al cerrar y RAF fuera de Angular después de reactivar tarjetas. Sin errores JavaScript.

[Muestra de los productos pulidos](./capturas/productos-genericos.png).

## Núcleo 54 — Búsqueda persistente con salida mediante X (07/12/2026)

Estado: solicitado por el usuario, aplicado y verificado; publicación autorizada por el usuario en la rama **local**.

- Antes, getProducto y anadirProducto borraban la búsqueda. Añadir varios artículos coincidentes obligaba a introducir la misma consulta cada vez.
- Retiradas esas dos llamadas automáticas a borrarBusqueda. Se conservan consulta, resultados, favoritos y actualización de cantidades/estado mediante los métodos existentes.
- EliminarProductoSelect elige la altura según el modo actual: si sigue activa la búsqueda, vuelve a sus resultados con el panel abierto; si la ficha procedía de Tu Lista, conserva el cierre habitual del panel.
- X visible mientras mostrarBusqueda es verdadero, incluso después de perder el foco o con el campo vacío. Reutiliza el estilo del botón de cerrar ficha, mide 44×44 px y tiene nombre accesible «Cerrar búsqueda», foco visible y activación mediante teclado. Sustituye el «Cancelar» que solo aparecía con foco.
- borrarBusqueda cancela la consulta pendiente, limpia texto/resultados/aviso y cierra cualquier ficha; al desactivar primero el modo de búsqueda, el panel vuelve a Tu Lista. El guard existente ignora los eventos con debounce posteriores al cierre.
- Archivos de ejecución: drawer.component.ts, drawer.component.html y drawer.component.scss. No se modifican API, datos, motor, estadísticas ni dependencias. Se conservan los eventos estadísticos existentes.

Fragmentos principales del cambio:

```ts
// Al cerrar una ficha, el modo decide a qué contenido volver.
this.toggleDrawer2(this.mostrarBusqueda ? 1 : 3);

// borrarBusqueda(): solo lo invoca ahora la X de salida.
this.busquedaPendiente?.unsubscribe();
this.valueBusquedaInput = '';
this.mostrarBusqueda = false;
this.buscando = false;
this.productos = [];
this.avisoError = '';
this.EliminarProductoSelect();
```

```html
<button *ngIf="mostrarBusqueda" type="button"
  class="cerrar-tarjeta cerrar-busqueda"
  aria-label="Cerrar búsqueda" title="Cerrar búsqueda"
  (click)="borrarBusqueda()">
  <!-- Icono X con el mismo trazado que Cerrar ficha. -->
</button>
```

- Compilación móvil de producción correcta. 25/25 comprobaciones de navegador: tres altas con la misma consulta sin repetir la petición de búsqueda; cantidades, eliminación/reincorporación, ficha y alta desde ficha; X con ratón/teclado, favoritos, vacío y respuesta tardía; cierre de ficha desde Tu Lista sin alterar su modo; imágenes y tipografía renderizadas. Sin errores JavaScript.
- Anchuras de 320, 390 y 1440 px: X de 44×44 y sin solapes/desbordamiento horizontal. Verificado el render con los estilos existentes.
- Las escrituras de lista y estadísticas de las pruebas se interceptaron y simularon exclusivamente en el navegador. No se añadieron artículos a la cuenta real. Los servicios del usuario ya estaban activos, se reutilizaron y permanecen activos; solo se cierra el navegador de pruebas.
- Detector estático ejecutado una vez: tres avisos de imagen por no interpretar los bindings [src] de Angular y un aviso de jerarquía al analizar el HTML sin su SCSS. Contraste con el navegador: todas las fotos cargadas y cabecera de resultados a 20 px frente a productos a 16 px. No se amplía el alcance para cambiar estilos ajenos a la X. Scripts de prueba temporales retirados; sin nuevos specs permanentes.

## Núcleo 55 — API separada y permisos en el servidor (12/12/2026)

Estado: aplicado y verificado en la rama **feature/despliegue-vercel**. Pasos 2.1 a 2.4 del despliegue en Vercel y Neon.

- Etiqueta **original-abp-2024** sobre main para conservar la referencia del proyecto original.
- Dos entradas sobre el mismo código: app/publica.js (app móvil) y app/completa.js (pública y administración). La pública no carga routes/admin, así que esas rutas devuelven 404.
- El registro crea siempre cuentas de tipo usuario. Las de personal se crean en POST /api/admin/usuarios, solo con rol superAdmin.
- La administración exige rol admin o superAdmin; las cuentas, superAdmin. Lista y eventos usan el usuario de la sesión e ignoran el que envíe el cliente.
- Validación de tipos, rangos e identificadores. Los errores internos se registran en el servidor y no se devuelven. Las respuestas ya no incluyen la contraseña cifrada.
- El token solo se acepta en la cabecera. Las fotos del catálogo son públicas y los clientes ya no lo añaden a sus direcciones.
- El campo foto de un producto solo lo cambia la subida de archivos: antes se podía escribir una ruta cualquiera, que después se usaba para borrar el archivo anterior.
- La clave JWT debe tener 32 caracteres o más; si no, la API no arranca. La API local escucha solo en 127.0.0.1.
- Retirado /api/usuarios-activos, un contador en memoria que no llegaba a contar y que ninguna pantalla usaba.
- Dependencias: añadidas pg y helmet; retiradas mysql, sqlite3, fs, http, uuid y cors; actualizadas las demás dentro de su versión mayor. mysql2 se mantiene hasta el paso a Postgres. Node 24.

Verificación en [pruebas](./pruebas.md).

## Núcleo 56 — De MariaDB a Postgres (14/12/2026)

Estado: aplicado y verificado en la rama **feature/despliegue-vercel** y en la rama de datos dev de Neon. Pasos 2.5 y 2.6. Los motivos están en el [diario del despliegue](./despliegue.md).

- Esquema en database/migraciones/001_esquema.sql y datos en database/semilla.sql. scripts/base-datos.cjs los aplica; el generador del catálogo escribe ya la semilla.
- Conexión con DATABASE_URL, certificado verificado y hasta cinco conexiones por proceso.
- Búsquedas sin distinguir tildes ni mayúsculas en helpers/busqueda.js; %, _ y \ se buscan como texto. Correo único sin distinguir mayúsculas.
- Estadísticas adaptadas: nombres entre comillas, TO_CHAR y recuentos numéricos. Orden por id en los listados paginados.
- admin y superAdmin usan SUPERADMIN_PASSWORD en lugar de la contraseña publicada.
- Retirados mysql2, scripts/verify-local.cjs, m4rket_local.sql y sustituir-catalogo.sql; siguen en el historial de Git. La MariaDB del equipo no se ha modificado.

## Núcleo 57 — Adaptación a Vercel (14/12/2026)

Estado: aplicado y verificado en local en la rama **feature/despliegue-vercel**. Paso 2.7; sin publicar. Los motivos están en el [diario del despliegue](./despliegue.md).

- api/index.js exporta app/publica.js como función. vercel.json define instalación, compilación, región fra1, 30 segundos por petición, rutas y cabeceras.
- npm run build:vercel compila la app y copia las fotos a dist/mobile/api/uploads/fotoproducto. Una foto inexistente devuelve no-imagen.png.
- Content-Security-Policy sin scripts en línea, eval ni orígenes externos. Malla.ts importa la compilación de webgl-obj-loader sin eval e inlineCritical queda desactivado.
- Retirados el código del chatbot (drawer y home) y la hoja externa de Font Awesome. El panel oculto #lista cierra ahora con cerrarLista(). Título m4rket e idioma es en index.html.
- Sin dependencias nuevas ni cambios en la API o los datos.

## Núcleo 58 — Configuración y documentación del despliegue (14/12/2026)

Estado: aplicado y verificado en la rama **feature/despliegue-vercel**. Paso 2.8.

- config/entorno.js lee solo backend/.env.local; deja de cargar el antiguo backend/.env.
- Tabla de variables por entorno en el [diario del despliegue](./despliegue.md) y aviso en .env.example.
- README con la tabla «Quiero cambiar…». Actualizados README_LOCAL, backend/README, arquitectura y estructura: Vercel, permisos, Node 24, ramas y número de productos.
- CLAUDE.md actualizado e incorporado al repositorio.

## Núcleo 59 — Límites de uso (14/12/2026)

Estado: aplicado en la rama **feature/despliegue-vercel** y verificado en una base temporal y en dev. Fase 3 del [despliegue](./despliegue.md).

- database/migraciones/002_limites_uso.sql crea la tabla limites_uso; config/limites.js define los máximos y middleware/limitar.js los aplica a acceso, registro, lista y eventos. Responde 429 con Retry-After.
- Suma y lectura en una sola consulta. Las claves son huellas HMAC. La IP solo se toma de x-real-ip dentro de Vercel.
- El drawer muestra el mensaje de espera al recibir un 429; acceso y registro ya mostraban el de la API.

## Núcleo 60 — Preparación de la base de producción (14/12/2026)

Estado: aplicado en la rama **feature/despliegue-vercel** y verificado en una base temporal. Fase 4 del [despliegue](./despliegue.md). Ejecutado en la rama main de Neon el mismo día.

- catalogo.sql separado de semilla.sql; el generador escribe en los dos y produce los mismos datos.
- npm run db:produccion aplica migraciones y catálogo, crea el usuario m4rket_app con permisos mínimos y guarda DATABASE_URL y JWTSECRETA en backend/.env.produccion.local, sin mostrarlas.
- tests/usuario-limitado.test.js recorre la app con esos permisos y comprueba que Postgres rechaza lo demás. check:api crea y borra un usuario temporal para ello.

## Núcleo 61 — Publicación y revisión de seguridad (14/12/2026)

Estado: app publicada en https://m4rket.vercel.app y revisada. Fases 5 y 6 del [despliegue](./despliegue.md). Rama **feature/verificacion-despliegue**, solo documentación.

- Proyecto de Vercel conectado a main, con DATABASE_URL y JWTSECRETA como variables secretas de producción y publicación manual. main protegida en GitHub.
- README con la dirección pública y el apartado Publicación. CLAUDE.md con las reglas de ramas y publicación. README_LOCAL al día.
- Pendiente: GET /api/productos con desde negativo responde 500 en lugar de 400; sin datos internos en la respuesta.

## Núcleo 62 — Cuenta demo para cada visita (15/12/2026)

Estado: aplicado y verificado en local en la rama **feature/cuenta-demo**; sin publicar. Fase 7 del [despliegue](./despliegue.md).

- database/migraciones/003_cuentas_demo.sql añade usuarios.caduca y la función borrar_demos_caducadas(), que solo puede ejecutar la app. scripts/base-datos.cjs la concede con FUNCIONES_APP.
- POST /api/demo, con límite propio, crea una cuenta usuario con la lista de config/demo.js y devuelve un token que dura lo que la cuenta. Antes borra las demos caducadas.
- Las cuentas demo no entran por /api/login, no alargan su sesión al renovarla y no aparecen en el listado del panel. helpers/jwt.js acepta la duración.
- App: página /demo, que reutiliza la sesión abierta, y botón «Probar sin registrarse» en el acceso. El acceso se compacta en pantallas de menos de 700 px de alto, para que se vea entero.

## Núcleo 63 — Ajustes de la app e iconos nuevos (15/12/2026)

Estado: aplicado y verificado en local en la rama **feature/ajustes-app**. Sin cambios en la base de datos.

- Menú: se cierra con la X, tocando fuera o con Escape; elegir una opción no lo cierra, para poder encadenar varias. El aviso de toque fuera se escucha fuera de Angular.
- Registro: en móviles de hasta 760 px de alto, foto más baja, contraseña y género en la misma fila, y el enlace final en una línea. Por debajo de 600 px, sin foto. Valores en el bloque AJUSTES de _auth-form.scss.
- Ficha de producto: empieza arriba aunque la lista estuviera desplazada; al cerrarla, la lista vuelve a su posición.
- GET /api/productos con desde negativo o no entero responde 400 en lugar de 500.
- Iconos: scripts/iconos-catalogo.cjs sustituye el dibujo plano. Envases con volumen por tipo, un color por variante, sello con lo que distingue a cada producto de sus hermanos y relieve en fruta y verdura. Se regeneran los 164 SVG con los mismos nombres; el SQL no cambia.

## Núcleo 64 — Acceso en una pantalla, altura del panel y pilas compradas (15/12/2026)

Estado: aplicado y verificado en local en la rama **feature/ajustes-app**. Sin cambios en la API ni en la base de datos.

- Acceso y registro comparten la versión compacta en pantallas de hasta 780 px de alto, portátiles incluidos: foto más baja, campos más juntos y enlace final en una línea. Por debajo de 600 px, sin foto. Variables --auth-*-compacto en _auth-form.scss; sustituyen a las --registro-*.
- Al cerrar la ficha con la X, el panel vuelve a la altura que tenía antes de abrirla, además de a su posición de scroll.
- Pila cerrada del mapa: los pendientes van delante y los comprados detrás, cada tarjeta con su propio verde. Antes solo se ponía en verde cuando estaba todo comprado (gestor-pines.ts).
