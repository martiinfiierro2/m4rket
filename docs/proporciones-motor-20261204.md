# Muebles y fotos más legibles; frigoríficos hacia el interior — 04/12/2026

Estado: aprobado por el usuario para commit y push en la rama `local` (04/12/2026). Continúa la [prueba inicial del relleno](./relleno-lineales-20261204.md).

La vista inicial y el zoom se ajustan posteriormente en [Vista frontal y zoom al cursor](./vista-zoom-cursor-20261204.md). Esta página conserva la verificación del bloque de proporciones.

## Resultado

Los 41 muebles aumentan un 15 % en altura y profundidad. Conservan su longitud y centro, evitando ocupar los pasillos o unir módulos que antes estaban separados. Los cuatro frigoríficos del lateral derecho giran -90° sobre su eje Y: su frontal local +Z queda orientado hacia -X, es decir, hacia el interior del supermercado.

Las fotos de producto aumentan un 25 % en sus dimensiones, sin estirarse por el escalado no uniforme del mueble y sin heredar el nuevo giro de los frigoríficos. Conservan su ubicación horizontal. Se eleva su origen para que el borde inferior quede por encima de la balda superior; se conserva el hueco anterior cuando era positivo y se establece un mínimo de 0,12 unidades locales cuando no lo era.

## Escalas locales

| Mueble | Antes (X, Y, Z) | Ahora (X, Y, Z) |
| --- | --- | --- |
| Estantería central | 1, 1, 1 | 1.15, 1.15, 1 |
| Fruta | 2.5, 2.5, 2.5 | 2.5, 2.875, 2.875 |
| Armario y frigorífico | 2, 2, 2 | 2, 2.3, 2.3 |
| Expositor doble | 3.3, 3.3, 3.3 | 3.3, 3.795, 3.795 |

En la estantería central, el eje largo del OBJ es Z y la profundidad es X. En los demás muebles, el largo es X y la profundidad es Z. Por eso se modifica un eje diferente según el tipo, manteniendo las longitudes originales.

## Código y motivos

Solo se cambia [MotorComponent](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.ts) y se regenera [productos-lineales.obj](../frontend/user-view/VersionMovil/src/assets/motor/objetos/productos-lineales.obj) con el [generador existente](../scripts/generar-productos-lineales.cjs).

El array de ubicaciones mantiene los mismos 41 elementos y el mismo orden: las referencias de productos continúan apuntando a su mueble. Las nuevas escalas y rotaciones se pasan a las llamadas existentes de crearModelo. El generador lee esas mismas transformaciones, de modo que envases y fruta se amplían y los bricks de los frigoríficos giran junto con su frontal.

La transformación de las fotos usa una matriz compensada. Se construye su orientación original en coordenadas del suelo, se aplica el aumento uniforme del 25 % y la nueva altura libre, y se multiplica por la inversa del mueble actual. Al heredar después la transformación del mueble se conserva la proporción y orientación de la foto. La misma función se usa para la reserva del encuadre y para dibujar el pin; evita que lo reservado y lo mostrado sean diferentes.

```ts
  private transformacionPin(indice: number): mat4 {
    // Altura/tamaño/giro del pin, escala/giro originales y altura local del OBJ del mueble.
    const grupo = indice <= 4 ? [2, 1, -45, 2.5, 0, 0.844583] : indice <= 30 ? [5, 2.5, 45, 1, 90, 2.291669] :
      indice <= 33 ? [6, 1.5, -45, 2, 0, 3.924199] : indice <= 37 ? [5, 1.5, -30, 2, 0, 3.149085] : [2, 1, -30, 3.3, 180, 1.512037];
    const mueble = this.ubicaciones[indice];
    const matriz = mat4.fromTranslation(mat4.create(), mueble.getTraslacion());
    mat4.rotateY(matriz, matriz, grupo[4] * Math.PI / 180);
    mat4.scale(matriz, matriz, [grupo[3], grupo[3], grupo[3]]);
    // La foto cuelga desde su origen: conserva un hueco libre sobre el mueble más alto.
    const separacion = Math.max(grupo[0] - grupo[1] - grupo[5], 0.12);
    const altura = grupo[5] * mueble.getEscalado()[1] / grupo[3] + separacion + grupo[1] * 1.25;
    mat4.translate(matriz, matriz, [0, altura, 0]);
    mat4.rotateX(matriz, matriz, -Math.PI / 2);
    mat4.rotateZ(matriz, matriz, grupo[2] * Math.PI / 180);
    const escalaFoto = grupo[1] * 1.25;
    mat4.scale(matriz, matriz, [escalaFoto, escalaFoto, escalaFoto]);

    // Compensa el escalado no uniforme y el giro del frigorífico: la foto mantiene su proporción.
    const inversaMueble = mat4.invert(mat4.create(), mueble.calcularMatriz());
    if (!inversaMueble) throw new Error('No se pudo colocar la foto del producto.');
    return mat4.multiply(mat4.create(), inversaMueble, matriz);
  }
```

Al crear el pin se usa una transformación inicial neutra y se asigna esta matriz con setMatrizTransf antes del recorrido. No se modifica TNodo, el selector por color, las texturas de producto o sus operaciones. Las alturas locales del grupo corresponden a los OBJ actuales; si se sustituyen por otros de distintas medidas, habrá que actualizar esos valores.

La cámara conserva su código, sus límites, los ángulos iniciales y el zoom 0.62. El encuadre automático se calcula con las dimensiones nuevas y la misma reserva usada por las fotos. En la vista comparada, la distancia pasa de 67.867 a 67.760 unidades, sin aplicar un alejamiento manual para compensar el tamaño de los muebles.

## Verificación

Build móvil y lint correctos. Las 41 comprobaciones cubren centros y proporciones de los 41 muebles, ausencia de solapes en planta, orientación de frigoríficos, aumento uniforme y orientación de las fotos, separación vertical, selección real con ratón, recorrido de 360°, drawer y tamaños de 390/430/768/1440 px. No hubo errores JavaScript ni WebGL.

Se compararon cuatro fotografías reales disponibles en el catálogo local (productos 12, 11, 10, 13) y se comprobaron las transformaciones y el hueco libre de las 41 ubicaciones, incluidas las que no tenían un producto de prueba asignado. El borde inferior de cada foto queda por encima del mueble.

Con los mismos cuatro pines, ambas versiones tienen 56 mallas y 57084 triángulos. El relleno mantiene 1851 figuras y 26168 triángulos. El escalado no añade geometría ni materiales; aumenta la superficie visible. El rendimiento en un teléfono físico sigue pendiente.

Las escrituras de API estuvieron bloqueadas durante las pruebas. No se cambiaron cuentas, listas, contadores, dependencias, estilos o funciones de compra. Se conservan el atlas, el generador y el cambio anterior de Malla. Los helpers de verificación son temporales y no se incorporan al proyecto.

## Para probarlo

Recarga http://localhost:4201 y abre el supermercado. Comprueba los frigos desde varios ángulos, toca las fotos y mueve el drawer. El usuario ha autorizado guardar y publicar este bloque en la rama `local`.

[Principal](./bocetos-redisenio/39-muebles-fotos-ampliados.png) · [Vista opuesta](./bocetos-redisenio/40-frigorificos-interior-detras.png) · [Detalle](./bocetos-redisenio/41-muebles-fotos-detalle.png) · [Evidencia](./proporciones-motor-20261204.json).
