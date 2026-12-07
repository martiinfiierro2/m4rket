# Pila compacta y portada por orden de alta

Núcleo 49 · 07/12/2026 · rama local · **sin commit ni push**.

Sustituye la disposición cerrada del [núcleo 48](./pilas-interaccion-20261207.md). Se mantienen el despliegue sin páginas, la X de cierre y el bloqueo de cámara al abrir.

## Qué cambia y por qué

- **Tarjetas alineadas:** cada capa posterior se desplaza solo 4 px a la derecha y 4 px hacia arriba. Hay como máximo dos capas detrás, por lo que la extensión total del reborde es 8 px en cada dirección. Se eliminan los giros de las capas. Así se reconoce la pila y se reduce cuánto tapa las ubicaciones cercanas. El contador se acerca al borde compacto; tamaños de foto, contador y X se conservan.
- **El primero añadido es la portada:** antes se ordenaba por ID del producto, algo que no representa la selección del usuario. Ahora cada producto reserva su orden antes de esperar a la API; las respuestas desordenadas no lo cambian. Ese mismo orden se usa al desplegar.
- **Al recargar se conserva el orden de alta:** la lista inicial del motor se ordena por el ID autoincremental de su línea de compra, no por el ID de producto ni por el orden de respuesta del servidor. No se modifica la lista del drawer ni se cambia el backend.
- Marcar comprado o refrescar un producto mantiene su posición. Borrar la portada deja delante al siguiente; borrar y volver a añadir un producto lo lleva al final. Vaciar la lista reinicia la secuencia. Las reservas se conservan al trasladar un producto entre ubicaciones.

## Código y archivos

### engine/scene/grupos-pines.ts

Se reduce la separación y se elimina el giro en el ajuste de las tarjetas cerradas:

```ts
const paso = 4, capasDetras = Math.min(2, total - 1);
if (rol === 'contador') return {
  x: ancla.ancho * .45 + paso * capasDetras + 4,
  y: -ancla.alto * .45 - paso * capasDetras - 8,
  tamano: 28, profundidad: .18
};
return { x: indice * paso, y: -indice * paso, profundidad: -.05 * indice };
```

### engine/scene/gestor-pines.ts

Se guarda el orden antes de solicitar los datos. No se elimina el paralelismo de las lecturas:

```ts
private ordenProductos = new Map<number, number>();
private siguienteOrden = 0;

// En crear, antes del await de leerProducto:
if (!this.ordenProductos.has(id)) this.ordenProductos.set(id, this.siguienteOrden++);

// En actualizar, para portada y despliegue:
const productos = [...g.productos.values()].sort((a,b) =>
  this.ordenProductos.get(a.idProducto)! - this.ordenProductos.get(b.idProducto)!);
```

Al eliminar se borra la reserva del producto; al vaciar se limpia el mapa de orden y se reinicia la secuencia. La actualización de datos o compra no lo reordena.

### components/motor/motor.component.ts

Se reconstruye la secuencia de selección al cargar una lista persistida:

```ts
const listaPorAlta = [...res.listacompra].sort((a, b) => Number(a.id) - Number(b.id));
for (const item of listaPorAlta) {
  this.listaCompra.push({ id: item.idProd, estado: item.comprado });
}
```

Los tres archivos están bajo frontend/user-view/VersionMovil/src/app/features/supermercado. [Diff completo respecto al estado al comenzar este bloque](./pilas-compactas-orden-20261207.patch). Anclaje al mueble, iluminación, texturas, cámara y API conservados; sin dependencias nuevas.

## Comprobaciones

- Compilación móvil de producción y ESLint dirigido: correctos.
- Jasmine: **43/43** (35 existentes + 8 temporales). Probados respuestas invertidas, IDs no correlativos, alta posterior, refresco, compra, eliminación/reinserción, vaciado y rebordes con 2/3/8 productos. Spec temporal retirado.
- Playwright CLI / Chrome: **23/23**, en 390×844, 320×568 y 1440×900. Capturas revisadas. Despliegue de ocho productos y X accesibles; mapa bloqueado al abrir; cierre conserva portada. Sin errores JavaScript.
- Se invirtió deliberadamente la respuesta de la lista; la portada siguió siendo el primer alta. Un segundo escenario simulado con orden de alta 76 → 69 → 70 mantuvo la foto 76 delante, también al recargar y al desplegar. Estas respuestas solo se alteraron en el navegador de pruebas; no se cambiaron productos ni listas de MariaDB.
- Detector de diseño: una ejecución, sin hallazgos. Prueba en teléfono físico pendiente. Los servicios locales se dejan arrancados.

[Evidencia estructurada](./pilas-compactas-orden-20261207.json).

![Pila compacta con los datos de B5](./pilas-compactas-orden-20261207/01-pila-compacta.png)

![Escenario simulado: el primer producto añadido tiene un ID mayor](./pilas-compactas-orden-20261207/02-primero-anadido.png)
