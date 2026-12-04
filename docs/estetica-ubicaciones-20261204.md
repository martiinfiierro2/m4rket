# Pulido visual de ubicaciones

Actualización posterior: el [núcleo 44](./ajustes-ubicaciones-promociones-20261204.md) establece una ubicación por producto y ajusta estas pantallas. Este informe conserva el estado y las comprobaciones de su bloque.

04/12/2026 · Núcleo 43 · rama `local` · **Aprobado para commit y push**.

Refinamiento del [núcleo funcional 42](./gestion-ubicaciones-20261204.md). Se mantiene la identidad clara marfil, pino y salvia y se trabaja la jerarquía, los controles y la adaptación al espacio.

## Qué se ha pulido

- Catálogo: título y recuento alineados, descripción con anchura de lectura, buscador con icono y acción de alta definida. Referencias y productos se distinguen con superficies suaves; las acciones de edición y eliminación tienen diferente peso.
- Tabla: columnas alineadas y estados de edición/confirmación reconocibles. En móvil, cada fila distribuye sus datos en dos columnas y muestra las etiquetas, conservando el contenido y los controles.
- Editor: cabecera separada con nombre de producto y cierre siempre visible; el contenido interior se desplaza. Dos columnas en escritorio para asignaciones y formulario; una columna en móvil.
- Asignaciones: código del hueco, fechas legibles y acciones más discretas. Los separadores distinguen filas sin acumular bordes alrededor de cada dato.
- Alta: etiquetas estáticas, campos del mismo ancho, separación regular y botones alineados. Se retiran los estilos antiguos que colocaban las etiquetas sobre los bordes de los campos.
- Accesos: icono y control Gestionar más ligeros en Productos; ubicaciones presentadas con el mismo estilo en la ficha y en la edición. Se separa la gestión de ubicaciones del resto del formulario.
- Paleta, tipografía existente, textos funcionales, datos y comportamiento conservados. No se añade modo oscuro, animaciones, librerías o funcionalidades.

## Archivos

| Archivos bajo frontend/admin-view/frontEnd/src/app | Motivo |
| --- | --- |
| pages/ubicaciones/ubicaciones.component.html y .css | Cabecera, búsqueda, tabla, controles y distribución móvil. |
| ubicaciones/gestor-ubicaciones-producto/gestor-ubicaciones-producto.component.html y .css | Estructura de cabecera/contenido, columnas y estados del editor. |
| ubicaciones/new-ubicacion/new-ubicacion.component.css | Corregir proporciones, etiquetas y espacio del alta. |
| pages/productos/productos.component.html y .css | Acceso Gestionar y presentación de referencias en el listado. |
| productos/edit-porducto/edit-porducto.component.html y .css | Separar y alinear la sección de ubicaciones de la edición. |
| productos/detail-producto/detail-producto.component.html y .css | Alinear el contenido de ubicaciones y su acceso en la ficha. |

Son once archivos de HTML y CSS. No se modifican TypeScript, JavaScript, SQL, dependencias, API, motor o datos de usuario. Los eventos y enlaces de formulario se comparan con el código al inicio del pulido.

## Código y motivo

La ventana mantiene su cabecera fuera del área que se desplaza. Así el cierre permanece accesible al bajar al formulario en una pantalla baja:

```css
.gestor {
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 48px);
  overflow: hidden;
}
.gestor-cabecera { flex-shrink: 0; }
.gestor-contenido { min-height: 0; overflow-y: auto; }
```

La tabla conserva sus campos y acciones. En móvil, la presentación distribuye cada fila en una cuadrícula y muestra sus data-label; los inputs siguen enlazados al borrador existente. El alta abandona las etiquetas absolutas, con position: static, y ocupa el ancho disponible.

[Diff completo del pulido](./estetica-ubicaciones-20261204.patch), comparado con el estado del núcleo 42. Las capturas y hashes del bloque anterior siguen documentando aquel estado.

## Verificación

- Build web de producción correcto, código de salida 0. Simplificadas reglas redundantes para mantener los estilos dentro del límite de 4 KiB por componente; presupuestos sin cambiar.
- 39 comprobaciones de navegador: tres accesos al editor, edición/cancelación, confirmación, despliegue de productos, alta, vacío, carga, error/reintento, seis asignaciones y nombre muy largo.
- Probadas anchuras 1440, 768, 390 y 320 px y una ventana de 1440 × 500. Sin desbordamiento; cabecera de cierre estable durante scroll, foco contenido y Escape operativo.
- Sin errores JavaScript ni escrituras de datos durante este recorrido. Las solicitudes de escritura estaban interceptadas; no se guardaron los borradores utilizados para las capturas.
- Comparados los hashes de los once archivos de lógica implicados con el bloque anterior, y los eventos/modelos de las cinco plantillas modificadas: se conservan.
- Detector de diseño ejecutado una vez; sus tres avisos de imagen corresponden a bindings Angular [src], contrastados con recursos cargados en pantalla. No se desactivan reglas.
- Archivos temporales de comprobación eliminados tras verificar. Se mantienen los servicios locales y las ediciones pendientes anteriores.

## Capturas reales

[Catálogo](./bocetos-redisenio/52-ubicaciones-pulidas.png) · [Editor](./bocetos-redisenio/53-editor-ubicaciones-pulido.png) · [Editor móvil](./bocetos-redisenio/54-editor-ubicaciones-movil.png) · [Alta](./bocetos-redisenio/55-alta-ubicacion-pulida.png) · [Acceso desde edición](./bocetos-redisenio/56-acceso-ubicaciones-edicion.png).

El editor de escritorio muestra A0 seleccionado en un borrador, sin guardar. Las cifras y asignaciones visibles proceden del catálogo actual. [Evidencia](./estetica-ubicaciones-20261204.json).

Para verlo: http://127.0.0.1:4200/ubicaciones o Productos → Gestionar.
