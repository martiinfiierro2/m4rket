# Acabado visual de la vista principal — 02/12/2026

Rama: `local`. Primero se publicó el bloque de disposición aprobado, commit `93745de8`. El usuario ha revisado este bloque visual y ha autorizado su commit y push.

## Resultado y motivo

Por indicación del usuario, esta vista utiliza siempre la apariencia clara, incluso si el sistema solicita una oscura.

Se aplica la dirección del [boceto principal aprobado](./bocetos-redisenio/12-boceto-principal.png): marfil, verde pino y salvia, superficies limpias, buscador con borde fino, cabecera compacta y fotografías originales de los productos. Los contenidos siguen siendo favoritos, resultados y ficha; las acciones y peticiones son las existentes.

| Archivo en frontend/user-view/VersionMovil | Cambio y motivo |
| --- | --- |
| src/app/home/home.page.html | Cesta SVG, contador «comprados de total» y etiqueta accesible del menú. Conserva los valores reales. |
| src/app/home/home.page.scss | Variables de la paleta clara, marca, cabecera y menú. El menú sigue por encima del buscador y tiene un área de interacción de 44 px. |
| src/app/app.component.scss | Fondo exterior coherente con la app. Conserva el marco de 430 px en ordenador y el ancho completo en dispositivos táctiles. |
| src/app/components/drawer/drawer.component.html | Fotografías con nombre alternativo, navegación de producto mediante botones, iconos coherentes, estados de búsqueda y precios en formato español. El cierre de sesión conserva su acción. |
| src/app/components/drawer/drawer.component.scss | Panel marfil, jerarquía, separadores y controles de 44 px. En menos de 360 px las cantidades pasan debajo para que el nombre siga siendo legible. La ficha comparte la paleta clara. |
| src/app/components/drawer/drawer.component.ts | Área del canvas independiente de la posición del panel; altura recogida adaptada a los controles; formato monetario y estado de espera de la búsqueda existente. |
| src/app/components/motor/motor.component.ts | Vista inicial oblicua de 45° y zoom 0,62 mediante los controles del motor. |
| src/app/components/motor/clases/TMotorTAG.ts | Fondo transparente de WebGL para que aparezca el marfil de la vista. No altera la iluminación de los muebles. |
| src/app/components/motor/motor.component.scss | La pantalla de carga hereda la paleta; conserva su animación. |

## Código de cámara y drawer

El drawer antes modificaba el límite inferior del canvas según su posición. Su observador recalculaba el encuadre y el mercado se encogía. Ahora usa siempre el área de la posición recogida:

```ts
// DrawerComponent.toggleDrawer2
const contenido = drawer.closest('ion-content');
contenido?.style.setProperty('--mapa-fin', this.alturaPosicion(3) + 'px');
```

La altura y la transformación del panel siguen cambiando. Al subirlo tapa el mapa, sin cambiar el tamaño, la proyección ni la distancia de cámara. Se elimina la variable privada posicionMapa, que ya no es necesaria.

```ts
// MotorComponent: vista inicial
this.zoomFactor = 0.62;
contexto.setRotacion(0, 45 * Math.PI / 180);
contexto.setZoom(this.zoomFactor);
```

En 390 × 844 el canvas conserva su rectángulo de **390 × 504 px, con inicio en y = 128**, en las posiciones 3, 2 y 1 y durante un arrastre real. Cámara, matrices de vista/proyección y zoom coinciden exactamente. Un cambio físico del viewport sigue ajustando el encuadre. La vista cercana permite recorrer el perímetro mediante los gestos existentes; no pretende mostrar todos sus extremos simultáneamente.

## Presentación de productos

Se reutiliza un Intl.NumberFormat de es-ES y EUR: «1,20 €». Los datos nulos no se presentan como cero, y un precio por kilo ausente se omite. La ficha conserva precio, promoción, cantidades, comprado, eliminación, ingredientes y su gráfico nutricional existente.

El estado buscando acompaña a la petición actual: espera, resultados, ausencia de coincidencias o error con reintento. Los favoritos no se mezclan con los resultados. No se añaden pestañas, estadísticas, una nueva vista de lista ni endpoints.

## Comprobaciones

- Compilación móvil de producción correcta y lint de Home, drawer y motor sin errores ni avisos.
- 28 pruebas existentes de mallas y estructuras correctas. No se añaden tests al repositorio.
- 25 comprobaciones de navegador con API simulada: cámara fija, arrastre, productos, cantidades, menú, teclado, espera/error/vacío/reintento, nombres largos, apariencia clara con cualquier preferencia del sistema y tamaños 320 × 640, 390 × 844, 430 × 932 y 1280 × 900.
- 7 comprobaciones adicionales de gestos y selección: un dedo, pellizco de dos dedos, ausencia de fichas accidentales, pase de color, toque nativo sobre el producto y fondo transparente. Eventos táctiles emulados con CDP en Chrome; no equivalen a una prueba en teléfono físico.
- Conservadas las 41 ubicaciones y los 51 modelos; sin errores de WebGL o JavaScript. Fotos originales cargadas correctamente.
- Contrastes de texto comprobados entre 4,85:1 y 9,02:1 en los pares principales de la paleta clara.
- Revisión Impeccable ejecutada una vez. Sus tres avisos de imagen no reconocen [src] de Angular; el aviso de jerarquía no resuelve el SCSS. Verificado el resultado real: imágenes cargadas y tamaños de 20/16/26 px en título/cuerpo/precio. No se desactivan reglas.

[Resultados y medidas](./visual-app-20261202.json).

## Capturas reales

Usan dos productos simulados con sus fotografías originales; no se modificó MariaDB.

- [Vista principal](./bocetos-redisenio/13-visual-inicial.png).
- [Panel desplegado](./bocetos-redisenio/14-visual-panel.png).
- [Ficha de producto](./bocetos-redisenio/15-visual-detalle.png).
- [Pantalla de 320 px](./bocetos-redisenio/18-visual-320.png) y [marco en ordenador](./bocetos-redisenio/19-visual-escritorio.png).

## Para revisar

Con los servicios locales habituales, abre http://127.0.0.1:4201/home. Comprueba el encuadre inicial y mueve el tirador por sus tres posiciones: debe cubrir el supermercado y descubrirlo al bajar, conservando su escala y su giro. Revisa una búsqueda y una ficha en tu móvil.

Se conservan los OBJ, las texturas, las luces, los shaders, los límites del giro y las operaciones de compra. Sin dependencias nuevas, cambios de API ni base de datos. Se conserva la edición previa del usuario en README_LOCAL.md. Prueba física pendiente; commit y push autorizados por el usuario.
