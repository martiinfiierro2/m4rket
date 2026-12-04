# Prueba de productos en los lineales — 04/12/2026

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026).

Evidencia de la versión inicial: los ajustes posteriores de tamaño, fotos y orientación se explican en [Proporciones y frigoríficos](./proporciones-motor-20261204.md).

## Qué se ve y qué representa

Los 41 muebles conservan su distribución y reciben 1851 figuras: 1.090 cajas, 324 latas, 248 botellas, 64 bricks y 125 piezas de fruta. Son envases genéricos con etiquetas propias y fruta de pocos polígonos, acordes con los muebles claros existentes. Se rellenan las dos caras de las estanterías centrales, los armarios, los expositores dobles, los muebles de fruta y los frigos.

El relleno es una prueba estética: no representa existencias, unidades a la venta o posiciones reales de cada SKU. Los productos de la lista siguen usando sus pines y fotografías actuales. El lote tiene ID -1, no abre fichas ni añade estadísticas. Los frigoríficos originales tienen vidrio opaco: sus bricks usan un relieve fino delante de ese plano para resultar visibles, sin cambiar el mueble.

## Cómo se contiene el coste

Todo el relleno forma **una sola malla**, una textura de 512 × 512 y un único nodo. La escena pasa de 51 a 52 mallas: una llamada de dibujo y un bucle RAF adicionales, sin un nodo por envase. No se animan los envases individualmente.

- Geometría añadida: 26168 triángulos; total de la escena sin pines: 57076, frente a 30908. El incremento geométrico es de aproximadamente el 85 %.
- Vértices que utiliza WebGL para el lote: 53692, por debajo del límite de 65.536 del índice UNSIGNED_SHORT usado por este motor.
- OBJ: 1366.0 KiB; gzip calculado: 276.9 KiB. La transferencia depende de la compresión configurada en el servidor.
- Atlas SVG autocontenido: 7701 bytes, sin imágenes, fuentes o recursos externos.
- Buffers adicionales: 1831.2 KiB. Textura con sus tres niveles: 1344.0 KiB. Suma aproximada: 3.10 MiB, excluyendo controlador y copias de JavaScript.

La forma de la fruta es un icosaedro de 20 triángulos. Los envases usan cajas abiertas por la base que apoya en la balda, cilindros de seis caras y botellas con hombro simple. Se omiten los detalles que no se aprecian desde la cámara del mapa. Un único atlas comparte los colores y las etiquetas entre todos los envases.

## Archivos y motivos

| Archivo | Cambio |
| --- | --- |
| [Generador](../scripts/generar-productos-lineales.cjs) | Lee con TypeScript las posiciones, rotaciones y escalas reales de los 41 muebles. Construye el lote en coordenadas del suelo y valida índices, vértices y el presupuesto de 30.000 triángulos. |
| [OBJ agrupado](../frontend/user-view/VersionMovil/src/assets/motor/objetos/productos-lineales.obj) | Geometría estática generada; no cambia los OBJ originales. |
| [Atlas](../frontend/user-view/VersionMovil/src/assets/motor/texturas/productos-atlas.svg) | Etiquetas y colores genéricos, con margen entre celdas para los mipmaps. |
| [MotorComponent](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.ts) | Añade el lote bajo el suelo, al margen del array de ubicaciones. Incluye una constante para desactivarlo y permite continuar sin relleno si el OBJ opcional falla. |
| [Malla](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/rendering/Malla.ts) | Reconoce el atlas nuevo como recurso local; reutiliza la orientación UV, caché, filtros y liberación existentes. |

No se modifican cámara, iluminación, shaders, OBJ de muebles, gestos, drawer, formularios, API, tablas o dependencias.

## Código añadido y razón

La constante MOSTRAR_PRODUCTOS_LINEALES = true activa la prueba. Cambiarla a false conserva la escena anterior y evita solicitar el lote y su atlas. No introduce un ajuste nuevo en la interfaz.

```ts
    // Un lote estático para todo el relleno; no altera las 41 ubicaciones ni sus IDs.
    if (MOSTRAR_PRODUCTOS_LINEALES) {
      try {
        await contexto.crearModelo(
          this.suelo,
          glMatrix.vec3.fromValues(0, 0, 0),
          glMatrix.vec3.fromValues(0, 0, 0),
          glMatrix.vec3.fromValues(1, 1, 1),
          'productos-lineales.obj',
          'malla',
          'productos-atlas.svg',
          -1,
          null
        );
      } catch (error) {
        if (contexto.destruido) throw error;
        console.warn('El supermercado se mostrará sin relleno de productos:', error);
      }
    }
```

El único cambio de carga de texturas en Malla es:

```ts
const esAtlas = nomTextura === 'mobiliario-atlas.png' || nomTextura === 'productos-atlas.svg';
```

## Comprobaciones y alcance de las medidas

Build móvil de producción y lint de los dos TypeScript modificados correctos. Las 24 comprobaciones de navegador cubren giros y zoom, pin con fotografía real, máscara de comprado, eliminación del pin, liberación de buffers/textura/RAF, recreación sin duplicados, tamaños de 390/430/768/1440 px, arrastre real y recuperación tras un 404 simulado del OBJ opcional. En la operación normal no aparecen errores JavaScript ni WebGL.

Se compararon exactamente la cámara y las matrices de los 41 muebles antes/después: coinciden. Las escrituras de la API se bloquearon en la sesión de prueba; las consultas y fotografías se leyeron del entorno local, sin cambiar listas, contadores o cuentas.

En este ordenador (AMD Radeon), las tandas estáticas de 120 frames y las tandas de giro de 240 frames con el relleno visible/oculto mantuvieron medianas de unos 6,9–7 ms y percentiles 95 de unos 7,2–7,4 ms. Están limitadas por la frecuencia de pantalla: indican que aquí se mantiene la fluidez, no que la geometría sea gratuita. **La prueba en un teléfono físico queda pendiente.**

## Cómo verlo o regenerarlo

Con la API y la app arrancadas, recarga http://localhost:4201 y abre el supermercado. Prueba el giro, el zoom, el drawer y tus pines. Para volver a los lineales vacíos, cambia la constante indicada a false.

Para regenerar los dos assets desde la distribución actual: node scripts/generar-productos-lineales.cjs. Utiliza dependencias ya instaladas del proyecto; este generador no se ejecuta en el navegador.

[Vista principal](./bocetos-redisenio/36-lineales-rellenos.png) · [Vista opuesta](./bocetos-redisenio/37-lineales-rellenos-detras.png) · [Detalle](./bocetos-redisenio/38-lineales-rellenos-detalle.png) · [Medidas y comprobaciones](./relleno-lineales-20261204.json).
