# Productos agrupados en el supermercado 3D

> Actualización: el [núcleo 48](./pilas-interaccion-20261207.md) elimina la paginación, refuerza la pila y bloquea la navegación al abrirla. Este informe conserva el estado anterior.

Núcleo 46 · 07/12/2026 · rama `local` · aplicado y probado, sin commit ni push.

Implementación de la [guía PDF](./GUIA_TARJETAS_AGRUPADAS_Y_UBICACIONES.pdf). El anexo de administración de aquella guía ya se resolvió en los núcleos 42–44. Se conserva la regla posterior de una sola ubicación por producto.

## Comportamiento

- Se agrupan los **productos de la lista de compra** por ID de ubicación. El contador indica productos distintos, no unidades. El orden es estable por ID de producto.
- Un producto conserva su foto habitual. Con varios, aparecen hasta tres capas OBJ y un contador generado en una textura de canvas 2D aplicada a otro OBJ. Todos siguen siendo hijos del mueble correspondiente.
- Tocar la pila despliega sus fotos sobre el plano de cámara. Elegir una recoge la pila y abre la ficha existente. Tocar el fondo, otra pila o pulsar Escape recoge el grupo anterior.
- En móvil se muestran hasta cuatro fotos por página en grupos grandes; en escritorio hasta seis. La distribución se adapta al espacio visible entre buscador y drawer. Los botones 3D anterior/siguiente y el indicador de página permiten llegar a todos los productos.
- Las matrices mundiales y el anclaje del nodo se conservan; el desplazamiento del despliegue se calcula en el dibujo y se usa también en selección. Durante el despliegue, las fotos y controles tienen prioridad de profundidad para que el mobiliario no los tape. Al cerrarlo se limpia el lienzo para evitar restos.
- Cada foto abierta conserva su máscara de comprado. La portada cerrada solo se vuelve verde cuando todos sus productos están comprados. El contador y las flechas mantienen su color.
- Incrementar cantidades no crea pines nuevos. Eliminar reduce el grupo; con uno vuelve la tarjeta individual y con cero se liberan nodos, texturas y objetivos. Las operaciones del drawer siguen usando sus métodos existentes.

## Código y motivos

| Archivo | Cambio y motivo |
| --- | --- |
| `engine/scene/grupos-pines.ts` | Tipos, distribución y generación de rótulos. Separa el producto del ID de selección y centraliza el límite de fotos visibles. |
| `engine/scene/gestor-pines.ts` | Grupos, portada, páginas, selección, compra y limpieza. Cada producto está en un Map por ID; versiones de carga impiden que una respuesta tardía lo recree después de borrarlo. |
| `components/motor/motor.component.ts` | Delega los métodos públicos de pines al gestor; traduce el picking al ID real antes de abrir el drawer; calcula el área visible y conserva los gestos existentes. |
| `engine/scene/TNodo.ts` | Propaga visibilidad real a las mallas al cambiarla y al asignar entidad. |
| `engine/rendering/Malla.ts` | Cancela/reanuda un único RAF, aplica la misma colocación en dibujo/picking, sube texturas generadas por revisión y restaura la profundidad tras el despliegue. |
| `engine/rendering/foto-hacia-camara.ts` | Desplaza y escala alrededor del centro de la foto en el plano de cámara, conservando el anclaje del mundo. |
| `TRecursoTextura`, `TRecursoMalla`, `EModelo`, `TMotorTAG` | Transportan la textura generada hasta WebGL; las fotografías siguen su carga habitual. |
| `assets/motor/shaders/fragmentShader.glsl` | Rótulos sin iluminación ni máscara de comprado; recorta el área transparente de los círculos. |

Los archivos de la tabla pertenecen a `frontend/user-view/VersionMovil/src/app/features/supermercado`, salvo el shader. [Diff completo del bloque](./grupos-pines-20261207.patch).

El flujo de selección ahora es:

```text
Lista -> productos y ubicación -> Map de grupos -> OBJ y contador
Toque -> pase de color -> objetivo de grupo / página / producto
Producto elegido -> ID real -> drawer.getProducto(id)
```

```ts
type ObjetivoPicking =
  | { tipo: 'producto'; idProducto: number; idUbicacion: number }
  | { tipo: 'grupo' | 'anterior' | 'siguiente'; idUbicacion: number };
```

El ID de picking nunca se envía a la API como ID de producto. Las operaciones asíncronas se serializan para no crear dos modelos al actualizar el mismo grupo. Cambiar de página conserva los recursos ya cargados; las fotos ocultas no mantienen RAF. Las referencias que no corresponden a un mueble real no generan una tarjeta sobre otro hueco por accidente.

## Verificación

- Compilación móvil de producción y lint dirigido correctos. Dependencias y presupuestos conservados.
- **48 tests correctos:** 35 existentes y 13 temporales sobre agrupación, IDs, estados comprados, reutilización, paginación, bajas, cargas tardías y un único RAF al reanudar.
- **130 comprobaciones de navegador:** 36 del recorrido de compra y grupos pequeños, 47 con veinte productos en B5 y 47 con veinte productos en E0, cerca del borde.
- Selección por píxeles reales del pase de color y clics reales: elegir cada foto abre su ID de producto, incluso después de girar. Verificadas las matrices mundiales sin cambios al girar.
- Ocho ciclos de apertura/cierre sin nuevas descargas de OBJ/fotos; mallas ocultas sin RAF. Grupos de veinte recorridos por todas sus páginas, con anterior/siguiente y redimensionado 320/390/768/1440.
- Contador independiente de cantidad; portada mixta/all-comprados; eliminación 3→2→1→0; ningún error JavaScript o WebGL en los recorridos finales.
- Detector visual sin hallazgos. No se han añadido dependencias, cambiado la API, migrado la base ni modificado cámara, luces, mobiliario o estilos del resto de la app.
- Base y API temporales retiradas. Comparados hashes de las diez tablas de trabajo antes/después: sin cambios. Se retiran los tests temporales y se conserva la evidencia. La documentación pendiente del núcleo 45 permanece.

[Resultados detallados](./grupos-pines-20261207.json). Las capturas usan datos temporales de demostración. Las pruebas se hicieron en Chrome de escritorio; falta teléfono físico y no se declara un benchmark de rendimiento en móvil.

## Probarlo en la aplicación

En el panel 4200, asigna dos productos al mismo hueco. Añade ambos a tu lista de compra en 4201: aparecerá la pila con «2». Tócala, elige una foto y comprueba su ficha. Tus asignaciones locales no se han cambiado para crear la demostración.

- [01-pila-cerrada.png](./grupos-pines-20261207/01-pila-cerrada.png)
- [02-tres-productos.png](./grupos-pines-20261207/02-tres-productos.png)
- [03-veinte-productos.png](./grupos-pines-20261207/03-veinte-productos.png)
- [04-grupo-en-el-borde.png](./grupos-pines-20261207/04-grupo-en-el-borde.png)
