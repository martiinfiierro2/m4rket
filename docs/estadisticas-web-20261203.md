# Estadísticas y estilo del panel privado — 03/12/2026

Estado: implementado y comprobado; aprobado por el usuario para commit y push en la rama `local`.

## Qué se ha completado

El panel /estadisticas consulta un agregado real de la API. Totales, rankings, días y zonas comparten una instantánea de lectura de MariaDB. El usuario puede elegir 7, 30 o 365 días, o un intervalo de hasta 366 días, y compararlo con los mismos días inmediatamente anteriores sin solapamiento.

Se muestran consultas, añadidos, reducciones/eliminaciones, marcas de compra, usuarios únicos con actividad, tramos de uso, localizaciones, QR y eventos de sección. Incluye tiempo medio por tramo y por usuario-día, relación entre marcas y añadidos, gráfico/tabla diaria, clasificación de productos y zonas de interés. Los días vacíos se rellenan con cero; las medias sin base se muestran sin inventar valores.

La explicación sencilla de cada fórmula y sus límites está en [ESTADISTICAS_WEB.txt](../ESTADISTICAS_WEB.txt). Los tipos de evento y el significado de los datos se conservan: una marca de compra no confirma una venta y una asociación a una zona no demuestra una visita física.

## Cálculos y decisiones

- Periodos: ambos extremos del intervalo elegido están incluidos. La consulta termina antes de las 00:00 del día siguiente. El periodo anterior tiene exactamente el mismo número de días.
- Variación: (actual − anterior) / anterior × 100. Con base cero y actividad nueva aparece «Sin base anterior»; cero frente a cero da 0 %.
- Usuarios: COUNT DISTINCT del identificador no vacío entre los ocho tipos de evento, tanto para el periodo completo como para cada día. No se suman los únicos diarios para obtener únicos del periodo.
- Tiempo por tramo: segundos válidos / registros activo con duración válida. Se admiten ceros y se excluyen nulos y negativos.
- Media diaria por usuario: segundos de usuarios identificados / parejas distintas (usuario, día) con duración válida. En la prueba conocida, 660 / 4 = 165 segundos.
- Relación marcas/añadidos: comprado / anadido × 100, sin limitar a 100 %. Son eventos; no es una conversión de ventas.
- Ranking: cuenta cada acción por producto dentro del periodo. Diez primeros por recuento descendente, con desempate por ID ascendente. Los productos eliminados conservan su recuento con un nombre explicativo.
- Zonas: consultas y localizaciones se unen con las ubicaciones vigentes al ocurrir el evento. Se deduplica una misma acción dentro de cada referencia de zona; si había varias zonas, se cuenta una asociación en cada una. Los porcentajes usan el total de asociaciones. Las consultas sin ubicación vigente conocida se muestran por separado.

Los tramos completos se atribuyen al día de su registro, no se distribuyen entre medianoches. Los intervalos de ubicación usan inicio incluido y fin excluido. No se añaden seguimiento de presencia, ventas ni nuevos eventos a la app móvil. Los datos demo importados siguen formando parte de los resultados.

## Código: archivos y motivos

| Archivo | Cambio |
| --- | --- |
| [Servicio de agregación](../backend/services/estadisticas.js) | Valida fechas y ejecuta cinco consultas agregadas dentro de una transacción REPEATABLE READ. Calcula comparaciones, series completas, medias y asociaciones por zona. |
| [Controlador de estadísticas](../backend/controllers/estadisticas.js) | Respuesta del panel, error 400 por fechas inválidas y error 503 ante fallos de lectura. |
| [Rutas de contadores](../backend/routes/datosContadores.js) | Añade GET /api/estadisticas con el JWT existente; conserva /api/contadores y su contrato para favoritos y páginas anteriores. |
| [Modelo del panel](../frontend/admin-view/frontEnd/src/app/models/estadisticas.model.ts) | Contrato TypeScript explícito de contadores, usuarios, tiempos, productos y zonas. |
| [Servicio web](../frontend/admin-view/frontEnd/src/app/services/estadisticas.service.ts) | Añade la carga del panel con las fechas y el token vigente; conserva los métodos existentes. |
| [Componente de estadísticas](../frontend/admin-view/frontEnd/src/app/pages/estadisticas/estadisticas.component.ts) | Sustituye cálculos dispersos y consultas por producto por el agregado coherente. Cancela peticiones obsoletas, redimensiona y libera el gráfico y el observador. Conserva DatosContadores para la página de datos original. |
| [Plantilla](../frontend/admin-view/frontEnd/src/app/pages/estadisticas/estadisticas.component.html) y [estilos](../frontend/admin-view/frontEnd/src/app/pages/estadisticas/estadisticas.component.css) | Datos, filtros, rankings, tabla diaria accesible y estados de carga, error y vacío. Fechas de calendario sin conversión horaria que desplace el día. |
| [Layout privado](../frontend/admin-view/frontEnd/src/app/layouts/admin-layout/admin-layout.component.ts), [plantilla](../frontend/admin-view/frontEnd/src/app/layouts/admin-layout/admin-layout.component.html) y [tema](../frontend/admin-view/frontEnd/src/app/layouts/admin-layout/admin-layout.component.css) | Extiende marfil, pino y salvia a la administración. Sus reglas compartidas usan exclusivamente el contenedor admin-shell. |
| [Formularios privados](../frontend/admin-view/frontEnd/src/app/layouts/admin-layout/admin-forms.css) | Controles y pasos existentes con el mismo aspecto; ajuste de anchura y columnas sin cambiar validaciones. |
| [Sidebar](../frontend/admin-view/frontEnd/src/app/commons/sidebar/sidebar.component.ts), [plantilla](../frontend/admin-view/frontEnd/src/app/commons/sidebar/sidebar.component.html) y [estilos](../frontend/admin-view/frontEnd/src/app/commons/sidebar/sidebar.component.css) | Navegación clara y compactable, cabecera de marca, menú horizontal en pantallas estrechas y salida roja suave. El nombre del usuario se presenta con interpolación, conservando roles y acciones. |

El estilo se aplica al panel después del acceso: stock, promociones, ubicaciones, estadísticas, cuentas y formularios. La landing, el dataset público, el login web y la app móvil no se modifican. Se conserva la apariencia clara.

## Verificación

Build web de producción correcto. Persisten los avisos de tamaño del bundle, presupuestos de estilos y dependencias CommonJS; no se cambian presupuestos ni se instalan dependencias para ocultarlos. Se retiran del componente estadístico las importaciones de Node y de utilidades de pruebas que no correspondían al código del navegador.

Las 94 comprobaciones de API se ejecutan contra MariaDB 10.4.32 real en un directorio temporal independiente: límites de día, periodo anterior, tendencia con/sin base, usuarios distintos, duraciones nulas/negativas/cero, media ponderada, relación superior al 100 %, ubicaciones históricas, varias posiciones en una zona y varias zonas, producto eliminado, intervalos inválidos, bisiesto y máximo de 366 días. Incluyen comprobaciones de valores diarios finitos y no negativos, y del contrato de favoritos. Los datos demo del entorno de prueba se restauran al terminar.

Las 38 comprobaciones de navegador conectan la compilación real a esa API y esa MariaDB. Revisan totales, fechas visibles, gráfico y tabla, rankings, periodos, error/reintento, respuestas tardías, fotografías, compactación del menú, navegación de stock/promociones/ubicaciones/cuentas, formularios, apariencia clara, salida y conservación visual de la web pública. Revisadas anchuras de 1440, 1024, 768, 390 y 320 px. Sin errores de JavaScript o recursos fallidos.

La revisión visual final inspecciona el panel en escritorio y móvil, el stock y el formulario. El detector se ejecuta una vez: el aviso de imagen no reconoce el binding de Angular, contrastado con imágenes cargadas; el de fuente genérica señala Roboto, conservada para seguir la identidad de la app y del panel. Sin reglas desactivadas.

No se cambia el SQL de instalación, la base real de XAMPP, las credenciales locales, el motor o la app móvil. Los guiones de prueba y sus servicios se retiran al terminar; no se añaden tests permanentes al repositorio. La prueba en el navegador/teléfono del usuario queda pendiente.

## Capturas y uso

[Estadísticas en escritorio](./bocetos-redisenio/32-estadisticas-web.png) · [Stock](./bocetos-redisenio/33-panel-stock.png) · [Formulario](./bocetos-redisenio/34-panel-formulario.png) · [Estadísticas en 390 px](./bocetos-redisenio/35-estadisticas-web-390.png) · [Evidencia](./estadisticas-web-20261203.json).

Reinicia la API para cargar el endpoint nuevo y arranca la web como siempre. Entra al panel y abre /estadisticas. No hace falta importar tablas nuevas. El documento TXT de la raíz explica lo que mide cada cifra y cómo se obtiene.
