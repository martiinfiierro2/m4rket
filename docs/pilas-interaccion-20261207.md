# Pilas más visibles y navegación bloqueada al abrirlas

> Actualización: el [núcleo 49](./pilas-compactas-orden-20261207.md) compacta las capas cerradas y elige la portada por orden de alta. Este informe conserva el estado anterior.

Núcleo 48 · 07/12/2026 · rama local · **sin commit ni push**.

Este bloque sustituye la paginación de los núcleos 46 y 47. Sus informes y capturas se conservan como historial.

## Resultado

- Pila cerrada con hasta tres fotos: capas separadas entre 10 y 16 px, desplazamiento diagonal, ligeros giros de −6°/+8° y un borde fino verde salvia. La foto principal permanece recta. El contador sigue contando productos distintos, no unidades.
- Al abrir se muestran **todos los productos juntos**, en una cuadrícula ajustada al espacio disponible. Se eliminan páginas, flechas y estado de página. Para los ocho productos de B5 se utilizan tres columnas, con la última fila centrada. Las fotos llegan hasta 74 px y se reducen si la ventana lo exige; con cantidades mucho mayores perderían legibilidad, como contrapartida de mostrarlas todas sin paginar.
- El mismo contador se convierte en una **X**, dibujada en su textura de canvas, con un área de 44 px y nombre de hover «Cerrar productos». Al cerrar recupera el número.
- Mientras haya una pila abierta se ignoran rueda, giro, desplazamiento y pellizco del mapa. Los arrastres no se confunden con pulsaciones. Tocar un producto sigue abriendo su ficha; la X, el fondo y Escape siguen cerrando. Tras cerrar se recuperan los gestos habituales.

## Archivos y motivos

| Archivo bajo VersionMovil/src | Cambio | Motivo |
| --- | --- | --- |
| app/features/supermercado/engine/scene/grupos-pines.ts | Distribución completa, capas diagonales y X generada | Distinguir la pila y elegir cualquier producto sin páginas |
| app/features/supermercado/engine/scene/gestor-pines.ts | Elimina estado de página, muestra todas las fotos y maneja el objetivo cerrar | Reutilizar contador y recursos existentes |
| app/features/supermercado/engine/rendering/foto-hacia-camara.ts | Giro de las capas en el plano de cámara | Dar profundidad visual manteniendo el anclaje al mueble |
| app/features/supermercado/engine/rendering/Malla.ts | Indicador capaPila enviado al shader | Aplicar el borde solo a las pilas cerradas |
| assets/motor/shaders/fragmentShader.glsl | Papel blanco y borde salvia en capas cerradas | Separar las fotos sin alterar muebles, luces o tarjetas individuales |
| app/features/supermercado/components/motor/motor.component.ts | Guarda compartida antes de actualizar la cámara | Mantener el mapa fijo mientras se elige un producto |

El gestor pasa de mostrar una página a mostrar todos los productos:

```ts
const visibles = abierto ? productos : productos.slice(0, 3);
if (productos.length > 1) {
  await this.rotulo(g, 'contador', abierto ? 'cerrar' : String(productos.length),
    abierto ? 'cerrar' : 'grupo');
}
```

La guarda se consulta tanto en la rueda como antes de las ramas de movimiento de punteros:

```ts
const navegacionBloqueada = () => this.pines?.grupoAbierto != null;

// wheel, después de preventDefault y antes de actualizar el zoom:
if (navegacionBloqueada()) return;

// pointermove, después de registrar el punto y antes de girar/desplazar:
if (navegacionBloqueada()) {
  if (punteros.size > 1 || Math.hypot(event.clientX - inicioX, event.clientY - inicioY) > 6) movido = true;
  return;
}
```

El [diff completo de este bloque](./pilas-interaccion-20261207.patch) compara con el estado al comenzar el núcleo 48, incluyendo los núcleos anteriores pendientes. Las matrices del mueble, la pose inicial y la sensibilidad de cámara cuando la pila está cerrada se conservan. Se mantienen los ocho productos reales de prueba, las máscaras de comprado y la reutilización de fotos/OBJ. No se añaden dependencias ni se cambia la API o el esquema.

## Verificación

- Compilación móvil de producción: correcta. ESLint dirigido a los cinco TypeScript: correcto. Detector de diseño sobre los seis archivos: una ejecución, sin hallazgos.
- Jasmine: **45/45**; 35 existentes y 10 temporales sobre cierre, contador, capas, encaje de 2/3/4/8/12/20 productos y conservación de matrices. El spec temporal se ha retirado tras ejecutarlo.
- Playwright CLI / Chrome: **85/85**. Login demo normal, ocho fotos seleccionables, X, cierre y recuperación de contador, rueda/arrastres/pellizco bloqueados al abrir y reactivados al cerrar, Escape, ficha real de café y reutilización de recursos al reabrir.
- Tamaños: 390×844, 320×568, 768×1024, 1440×900 y 390×500. Ocho fotos y X accesibles en todos; capturas inspeccionadas. Sin errores JavaScript durante el recorrido.
- Las lecturas y el login utilizan la API local; las demás escrituras del navegador se interceptan durante la prueba. No se modifica el catálogo ni las listas. Los servicios locales se dejan arrancados. Prueba en teléfono físico pendiente.

[Evidencia estructurada](./pilas-interaccion-20261207.json).

## Probarlo en local

1. Abrir la app de 4201 y recargar. Entrar con la cuenta habitual o la demo que ya contiene el lote B5; no volver a importar el SQL.
2. Tocar la pila con contador 8. Aparecen las ocho fotos y la X.
3. Intentar girar, desplazar o ampliar: el supermercado permanece fijo.
4. Tocar la X: vuelve la pila y se puede navegar. Elegir una foto abre su ficha existente.

![Pila cerrada](./pilas-interaccion-20261207/01-pila-cerrada.png)

![Ocho productos y cierre](./pilas-interaccion-20261207/02-ocho-productos.png)

![Pantalla estrecha](./pilas-interaccion-20261207/03-pantalla-estrecha.png)
