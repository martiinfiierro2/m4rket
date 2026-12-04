# Gestión de ubicaciones y asignaciones de productos

Actualización posterior: el [núcleo 44](./ajustes-ubicaciones-promociones-20261204.md) establece una ubicación por producto y ajusta estas pantallas. Este informe conserva el estado y las comprobaciones de su bloque.

04/12/2026 · Núcleo 42 · rama `local` · **Aprobado para commit y push**.

Corregidos los fallos del [diagnóstico previo en PDF](./GUIA_TARJETAS_AGRUPADAS_Y_UBICACIONES.pdf). El catálogo edita el hueco; el editor de producto gestiona su relación con ese hueco. Los cambios se han activado en los servicios locales.

El aspecto se ha pulido después en el [núcleo 43](./estetica-ubicaciones-20261204.md). Este informe conserva la verificación funcional y las capturas previas.

## Comportamiento final

- Productos → columna Ubicaciones → **Gestionar**: añadir, cambiar o retirar asignaciones. El mismo editor está disponible desde la ficha y desde la edición del producto.
- El selector carga todas las ubicaciones, admite varios productos distintos en el mismo hueco y deshabilita las que ese producto ya tiene. Se rechazan también los duplicados desde la API.
- El formulario de asignación muestra sus fechas y permite fin vacío. El alta empieza con la fecha local de hoy; una fecha vacía se envía como null. Cambiar guarda la asignación existente y retirar elimina solo la relación.
- Editar asignaciones no pierde los campos de producto que estén modificados sin guardar. Ambos formularios guardan de forma independiente, explicado junto al botón.
- Ubicaciones guarda mediante PUT confirmado. Se edita una copia del valor; cancelar la descarta sin dejar cambios falsos en pantalla.
- Búsqueda por referencia y hueco (A, A0 o A-0); paginación con diez registros y total real. Una eliminación en la última página ajusta la página visible.
- Se pueden desplegar los productos que utilizan cada hueco y abrir sus fichas. La eliminación del hueco requiere confirmación con el número de asignaciones afectadas.
- Las altas esperan la respuesta antes de cerrar. Errores de carga/guardado, reintento, fechas inválidas, duplicados, envíos repetidos y cierre durante guardado están controlados.
- Se conserva el estilo claro. Editor con foco contenido, cierre por Escape, desplazamiento y adaptación a pantallas estrechas.

## Archivos y motivos

| Archivo | Cambio |
| --- | --- |
| backend/controllers/ubicaciones.js | Listado completo, búsqueda, posición cero, orden estable, metadatos de paginación, productos asociados, comprobación de duplicados e IDs ausentes. |
| backend/routes/ubicaciones.js | Conecta GET /todasUbicaciones y valida posición entera no negativa. |
| backend/controllers/Enubicacion.js | Valida producto/hueco, duplicados y fechas; conserva contratos de lectura y distingue asignaciones inexistentes. |
| backend/routes/Enubicacion.js | Fechas opcionales y validación de las que se envían; admite asignaciones sin vencimiento, como permite el modelo. |
| services/ubicaciones.service.ts | Cabecera vigente en cada llamada, prioridad de sesión local del panel, búsqueda y actualización de asignación. |
| ubicaciones/gestor-ubicaciones-producto/* | Un editor compartido por los tres puntos de entrada, con carga, confirmación, errores y foco. |
| pages/productos/productos.component.ts y .html | Acción visible Gestionar, actualización del listado y sustitución del antiguo modal de añadir. Los helpers anteriores no utilizados se conservan. |
| productos/edit-porducto/edit-porducto.component.ts y .html | Abre el editor y actualiza solo Ubicacions para conservar el borrador del resto del producto. |
| productos/detail-producto/detail-producto.component.ts y .html | Abre el mismo editor; espera a tener datos y vista antes del gráfico, y lo libera al salir. Evita fallos de ficha durante este recorrido. |
| pages/ubicaciones/ubicaciones.component.ts, .html y .css | Borrador, PUT, cancelación, búsqueda, paginación coherente y productos asociados al hueco. |
| ubicaciones/new-ubicacion/new-ubicacion.component.ts y .html | Alta confirmada, errores visibles, validaciones y eventos para actualizar el catálogo; elimina la dependencia circular del componente padre. |

Las rutas de frontend de esta tabla son relativas a frontend/admin-view/frontEnd/src/app. Son diecinueve archivos de código en total. El SQL, el modelo de relación, los roles, las dependencias, la landing y los archivos del motor móvil no se modifican. Se conserva la edición previa del usuario en el modelo y los espacios de su ruta de relaciones.

## Código principal y motivos

El selector tenía un endpoint solicitado pero no declarado. Ahora se conecta al controlador autenticado:

```js
router.get('/todasUbicaciones', validarJWT, obtenerTodasUbicaciones);
```

Guardar deja de hacer una lectura y confirma el cambio antes de salir de edición:

```ts
this.servicio.putUbicacion(u.id, body).pipe(timeout(15000)).subscribe({
  next: res => {
    this.guardando = false;
    if (!res.ok) { this.error = res.msg; return; }
    this.editando = null;
    this.getUbicaciones();
  },
  error: err => {
    this.guardando = false;
    this.error = err.error?.msg || 'No se pudo guardar la ubicación. Vuelve a intentarlo.';
  }
});
```

Cancelar funciona porque los inputs escriben sobre un borrador separado:

```ts
this.editando = u.id;
this.borrador = { referencia: u.referencia, posicion: u.posicion };
// Cancelar descarta la edición; la fila original no se había modificado.
this.editando = null;
```

El cambio de asignación y el alta utilizan el mismo formulario:

```ts
this.ejecutar(this.editando === null
  ? this.servicio.postUbicacionProducto(body)
  : this.servicio.putUbicacionProducto(this.editando, body));
```

[Diff completo del bloque](./gestion-ubicaciones-20261204.patch), comparado con los archivos al inicio de este trabajo, sin incorporar las ediciones previas del usuario. Es un patch sin líneas de contexto; para revisarlo basta abrirlo. No se aplica automáticamente.

## Comprobaciones

- Build web final con código de salida 0. Se conservan los avisos previos de bundle, CSS y CommonJS; no se modifican presupuestos ni se instalan paquetes.
- Lint dirigido de los siete TypeScript y comprobación de sintaxis de los cuatro JavaScript del backend correctos.
- **44 comprobaciones API** sobre MariaDB real en una base temporal: selector de 41 posiciones, recorrido de páginas sin saltos, búsqueda, posición cero, altas/ediciones/borrados, duplicados, fechas, IDs ausentes y dos productos en la misma ubicación.
- **36 comprobaciones de navegador** con la web real y API/base temporales: tres entradas al editor, cancelación, persistencia, fallos y reintentos, borrador del producto, retirada sin borrar hueco, bloqueo de doble clic, teclado y anchuras 1440/768/390/320.
- Verificada además la prioridad del token local frente a una sesión antigua. Sin errores JavaScript observados en el recorrido.
- Reiniciados los tres procesos del arranque local para activar las nuevas rutas. Comprobación de lectura contra 3030/4200: login demo, selector HTTP 200 con los 40 huecos actuales de la base de trabajo y tabla paginada; escrituras bloqueadas. El SQL demo de pruebas tiene 41; el recuento de la base utilizada por el usuario se conserva.
- Detector de diseño ejecutado una vez. Corregido el gris del precio anterior con el color secundario del panel; tres avisos de imagen son bindings Angular, contrastados con imágenes reales cargadas.
- Los cambios de datos se realizan exclusivamente en m4rket_test_ubicaciones_20261204, separada de m4rket_local. Al terminar se elimina la base temporal, su API y los archivos nuevos de prueba.

[Evidencia sin credenciales](./gestion-ubicaciones-20261204.json) · [Editor](./bocetos-redisenio/49-editor-ubicaciones-producto.png) · [Catálogo](./bocetos-redisenio/50-catalogo-ubicaciones.png) · [320 px](./bocetos-redisenio/51-editor-ubicaciones-320.png). Las dos primeras capturas usan datos temporales; la última es una lectura de la instalación habitual.

## Para probarlo

Abre http://127.0.0.1:4200/productos. En la columna Ubicaciones pulsa Gestionar. Elige un hueco, añade la asignación, cámbiala y retírala; puedes asignar ese mismo hueco a otro producto. La ficha y Editar producto ofrecen el mismo editor.

En Ubicaciones, busca A0, edita y cancela: el valor debe quedar intacto. Guardar confirma el PUT; la lista y los productos que usan el hueco se actualizan. Crear una ubicación no añade geometría al mapa.

## Catálogo de trabajo conservado

La instalación habitual contiene 40 ubicaciones: A1 no está en el catálogo, mientras que el SQL demo contiene las 41. No se ha recreado la fila ni sus antiguas asignaciones. Si se necesita recuperar ese hueco, el catálogo permite añadir referencia A y posición 1 y asignarle productos. Esto no mueve ni crea la geometría del motor.

## Límites deliberados

El usuario implementará la pila visual de productos en el motor. Este bloque prepara su gestión de datos y no cambia cómo se muestran ahora los pines.

Se conserva el CRUD y el esquema existentes. Cambiar una asignación actualiza su fila; no se ha introducido un historial completo de traslados. Conservar todas las visitas de un producto a un hueco, incluidas vueltas al mismo lugar, requiere una decisión de esquema posterior y no se presenta como resuelto.

El PDF conserva el diagnóstico previo como referencia histórica. Esta página describe su corrección posterior.
