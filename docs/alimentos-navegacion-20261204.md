# Alimentos mayores y prueba de navegación — 04/12/2026

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026). Continúa la [vista frontal y el zoom al cursor](./vista-zoom-cursor-20261204.md).

## Cambio visual

Los envases aumentan un 8 % en anchura, altura y profundidad. La fruta aumenta su radio un 12 %. Se mantienen los centros de las piezas y las bases de los envases apoyadas en las baldas. Las 1.851 figuras siguen formando una sola malla: 26.168 triángulos y 53692 vértices GPU, dentro del límite de 16 bits.

Se modifica el [generador](../scripts/generar-productos-lineales.cjs) y se regenera [productos-lineales.obj](../frontend/user-view/VersionMovil/src/assets/motor/objetos/productos-lineales.obj). El atlas resultante es idéntico. No se cambian muebles, fotos, cámara, controles o lógica de compra.

```js
const ESCALA_ENVASES = 1.08;
const ESCALA_FRUTA = 1.12;

// En pack, antes de construir la geometría:
w *= ESCALA_ENVASES;
h *= ESCALA_ENVASES;
d *= ESCALA_ENVASES;

// En fruit, antes de construir el icosaedro:
r *= ESCALA_FRUTA;
```

El aumento ocurre al regenerar el asset; no se añade cálculo por envase durante el renderizado. Regeneración: node scripts/generar-productos-lineales.cjs.

## Encaje y coste

Se verificaron los vértices del OBJ contra las zonas interiores de las baldas y expositores, incluyendo sus techos y laterales. Todos quedan dentro de las regiones previstas y los 41 muebles conservan relleno. También se comparó la altura máxima de alimentos de cada mueble con la foto que puede corresponderle: las fotos de las 41 ubicaciones quedan por encima del relleno, con una separación mínima de 0.03422 unidades de mundo.

Con los mismos tres pines de prueba, antes y después hay 55 mallas y 57082 triángulos. La cámara y el encuadre inicial son idénticos. En una tanda de 240 frames por versión, la mediana fue 6.9 ms antes y 6.9 ms después; percentil 95 7.1 / 7.2 ms. Son medidas en este ordenador, limitadas por la sincronización de pantalla; no garantizan el rendimiento de un teléfono físico.

## Navegación: qué se probó

Las 30 comprobaciones incluyen geometría y un recorrido por controles reales:

- Entrar en la escena frontal, apuntar a la foto de un alimento y acercar con 16 eventos de rueda.
- Comparar la misma ampliación con el zoom central anterior, reproducido con setZoom sin ancla.
- Desplazar con botón derecho en zoom 0.58 y 0.25, comprobando dirección, continuidad y ausencia de selección accidental.
- Girar e inclinar con arrastre izquierdo, desplazar y volver a usar zoom al cursor sobre la vista resultante.
- Tocar una foto tras combinar esos movimientos y comprobar que abre la ficha del producto correcto.
- Mover el drawer por sus posiciones, manteniendo zoom y dimensiones del canvas.
- Simular pellizco y desplazamiento con dos contactos, soltar y volver a girar con uno; cancelar un contacto sin dejar el control atascado.
- Repetir navegación y anclaje en viewports 320, 390, 768 y 1440 px, incluido el marco centrado con margen lateral.
- Salir y entrar por el ciclo de vida de Ionic: se recuperan zoom y desplazamiento iniciales y existe un único lote de relleno.

No se observaron errores JavaScript o WebGL. Las escrituras de API estuvieron bloqueadas, incluidos los registros de uso; el catálogo y las fotografías se consultaron en el entorno local. Los helpers se retiraron después, sin tests permanentes.

## Resultado de la comparación

Para un acercamiento de 0.58 a 0.42, el zoom central desplazó el producto 30.58 píxeles CSS. El zoom anclado desplazó el punto bajo el cursor 0.000002 píxeles. La comparación usa el mismo punto y factor final. Se mide el píxel CSS real del ratón, ya que el navegador redondea las coordenadas del evento de rueda.

Esto confirma la mejora para inspeccionar una zona concreta: el alimento señalado permanece bajo el cursor durante la ampliación. El recorrido de giro, desplazamiento y selección se completó sin fallos funcionales; el código de navegación permanece idéntico al bloque anterior.

La sensibilidad del arrastre conserva su comportamiento anterior y depende del zoom. En el ensayo, mover el ratón 45 × 15 píxeles desplazó una referencia del mapa 34.7 × 10.3 píxeles con zoom 0.58, y 80.5 × 23.9 con zoom 0.25. Al acercarse, el movimiento resulta más sensible. No se ha recalibrado ese control en este bloque.

## Para probarlo

Recarga http://localhost:4201. Acerca con la rueda hacia un alimento, gira con el botón izquierdo y desplaza con el derecho. En pantalla táctil, un dedo gira y dos permiten pellizcar y desplazar. Comprueba las fotos y el drawer. La comprobación física en un teléfono y con el trackpad del usuario queda pendiente.

[Vista general](./bocetos-redisenio/44-alimentos-ampliados.png) · [Detalle](./bocetos-redisenio/45-alimentos-ampliados-detalle.png) · [Recorrido combinado](./bocetos-redisenio/46-recorrido-navegacion.png) · [Evidencia](./alimentos-navegacion-20261204.json).
