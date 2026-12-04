# Ubicación única por producto y ajustes del panel

Núcleo 44 · 04/12/2026 · rama `local` · aprobado para commit y push.

## Correcciones y motivos

1. **Un producto, como máximo una ubicación. Una ubicación, varios productos.** El editor carga la asignación existente como cambio, sin ofrecer añadir otra. La API valida por `idProd`, excluyendo la propia relación al modificar. Una transacción bloquea la fila del producto para que dos altas simultáneas no creen dos ubicaciones. No se bloquea el hueco para otros productos.
2. **Edición compacta.** Ubicación, referencia y botón quedan dentro del primer paso de Editar producto. Se elimina el bloque grande que aparecía también bajo Foto e Información nutricional. El editor compartido usa una sola columna, ancho máximo de 520 px, cabecera estable y desplazamiento interior si la ventana es baja.
3. **Guardar y cerrar.** Solo una respuesta `ok` emite actualización y cierre. Si falla, conserva el modal y el borrador para reintentar. Cancelar no guarda. Retirar mantiene confirmación y, al completarse, cierra y actualiza.
4. **Cabecera de Ubicaciones.** Buscador accesible y botón de alta, siguiendo Productos; retirados título, contador y texto introductorio. Se conserva la búsqueda, la paginación y la gestión del hueco.
5. **Promociones / Tipos de promoción.** Dos botones agrupados con selección visible y `aria-pressed`. Conservan el método de cambio existente y actualizan la acción de alta correspondiente. Se puede cambiar de modo con teclado.

## Archivos de código

- [frontend/admin-view/frontEnd/src/app/ubicaciones/gestor-ubicaciones-producto/gestor-ubicaciones-producto.component.html](../frontend/admin-view/frontEnd/src/app/ubicaciones/gestor-ubicaciones-producto/gestor-ubicaciones-producto.component.html)
- [frontend/admin-view/frontEnd/src/app/ubicaciones/gestor-ubicaciones-producto/gestor-ubicaciones-producto.component.css](../frontend/admin-view/frontEnd/src/app/ubicaciones/gestor-ubicaciones-producto/gestor-ubicaciones-producto.component.css)
- [frontend/admin-view/frontEnd/src/app/ubicaciones/gestor-ubicaciones-producto/gestor-ubicaciones-producto.component.ts](../frontend/admin-view/frontEnd/src/app/ubicaciones/gestor-ubicaciones-producto/gestor-ubicaciones-producto.component.ts)
- [frontend/admin-view/frontEnd/src/app/productos/edit-porducto/edit-porducto.component.html](../frontend/admin-view/frontEnd/src/app/productos/edit-porducto/edit-porducto.component.html)
- [frontend/admin-view/frontEnd/src/app/productos/edit-porducto/edit-porducto.component.css](../frontend/admin-view/frontEnd/src/app/productos/edit-porducto/edit-porducto.component.css)
- [frontend/admin-view/frontEnd/src/app/pages/ubicaciones/ubicaciones.component.html](../frontend/admin-view/frontEnd/src/app/pages/ubicaciones/ubicaciones.component.html)
- [frontend/admin-view/frontEnd/src/app/pages/ubicaciones/ubicaciones.component.css](../frontend/admin-view/frontEnd/src/app/pages/ubicaciones/ubicaciones.component.css)
- [frontend/admin-view/frontEnd/src/app/pages/promociones/promociones.component.html](../frontend/admin-view/frontEnd/src/app/pages/promociones/promociones.component.html)
- [frontend/admin-view/frontEnd/src/app/pages/promociones/promociones.component.css](../frontend/admin-view/frontEnd/src/app/pages/promociones/promociones.component.css)
- [backend/controllers/Enubicacion.js](../backend/controllers/Enubicacion.js)

## Código central

La comprobación ya no busca la pareja producto/hueco, sino cualquier asignación del mismo producto:

```js
const where = { idProd: value.idProd };
if (id) where.id = { [Op.ne]: id };
// Dentro de una transacción, tras bloquear la fila de Producto:
await Enubicacion.findOne({ where, transaction, lock: transaction.LOCK.UPDATE });
```

El formulario decide POST o PUT según exista asignación. Tras confirmar el guardado:

```ts
this.actualizado.emit();
this.cerrar.emit();
```

[Diff completo respecto al estado del núcleo 43](./ajustes-ubicaciones-promociones-20261204.patch).

## Compatibilidad y alcance

Los endpoints y el JSON conservan sus nombres y arrays (`Ubicacions`, etc.) para no romper la app ni el motor. La estructura SQL y las asociaciones Sequelize existentes se conservan: la regla de una ubicación se aplica en los métodos de escritura de la API. Una escritura SQL manual puede saltarse esa regla. No hay migración ni eliminación automática de datos.

Si se reciben varias ubicaciones antiguas, el editor las muestra y bloquea guardar otra hasta retirar las sobrantes; no elige ni borra una por su cuenta. La consulta de la base local actual encontró **cero productos con varias ubicaciones**.

El motor 3D, las tarjetas agrupadas, las estadísticas y el resto de datos del producto no cambian. Sin dependencias nuevas. El buscador de promociones conserva su comportamiento anterior; este bloque trata el selector de modo.

## Verificación

- Build web de producción correcto (salida 0). Se conservan los presupuestos y los avisos ya existentes del proyecto.
- **13 comprobaciones de API** con MariaDB real: altas, cambio conservando ID, rechazo de segunda ubicación, hueco compartido, fechas, IDs y dos altas simultáneas.
- **35 comprobaciones en navegador**: tres accesos al editor, guardado/cierre/refresco, cancelar, error/reintento, retirar/asignar, primer paso, tamaños 1440/768/390/320 px, ventana baja y selector con teclado.
- Datos de prueba en una base y API temporales separadas. Las escrituras del recorrido no afectan a la base del usuario. La base, API y scripts temporales se retiran al terminar.
- API local recargada; web 4200 y app 4201 disponibles. Comprobación local de login y lectura correcta, sin modificar datos.
- Detector visual ejecutado una vez; el único aviso es el binding `[src]` de una foto existente, contrastada en pantalla. No se desactiva ninguna regla.

[Evidencia de comprobaciones](./ajustes-ubicaciones-promociones-20261204.json).

## Capturas reales con datos temporales de demostración

- [57-ubicaciones-cabecera-simple.png](./bocetos-redisenio/57-ubicaciones-cabecera-simple.png)
- [58-ubicacion-unica-producto.png](./bocetos-redisenio/58-ubicacion-unica-producto.png)
- [59-ubicacion-primer-paso.png](./bocetos-redisenio/59-ubicacion-primer-paso.png)
- [60-selector-promociones.png](./bocetos-redisenio/60-selector-promociones.png)
- [61-ubicacion-unica-movil.png](./bocetos-redisenio/61-ubicacion-unica-movil.png)
