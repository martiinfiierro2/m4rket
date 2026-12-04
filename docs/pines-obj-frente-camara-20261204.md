# Fotos mayores en los OBJ del supermercado

04/12/2026 · Núcleo 41 · rama `local` · Aprobado por el usuario para commit y push.

Las fotografías conservan el OBJ original y su relación con el mueble. Aumenta el tamaño y cambia únicamente la orientación de dibujo para mirar a la cámara: el centro de la foto no se desplaza al girar. No hay tarjetas HTML, líneas de conexión ni recolocación en pantalla.

## Archivos y motivos

| Archivo | Cambio y motivo |
| --- | --- |
| `motor.component.ts` | Factor de foto 1.25 → 2: 60 % más de ancho y alto respecto al bloque anterior. La reserva de altura utiliza el mismo factor para mantener la foto por encima de la balda. Reutiliza el picking para el nombre al pasar el ratón, sin rótulos permanentes. |
| `Malla.ts` | Aplica la orientación frontal únicamente a las mallas `pin`, antes de los programas visible y de selección. Ambos pases usan la misma geometría para que el toque coincida con la foto. |
| `foto-hacia-camara.ts` | Calcula la orientación alrededor del centro mundial del OBJ, sin modificar la matriz del nodo, su padre o la cámara. |

Se conservan los OBJ y las texturas existentes, los muebles, el relleno, el filtro verde de comprado, el encuadre, el zoom hacia el cursor y los controles. No cambian el HTML, el SCSS ni el módulo de la pantalla respecto al inicio de este bloque. Sin dependencias nuevas.

## Cómo se fija la fotografía

El plano de `pin.obj` ocupa X de −0.5 a 0.5, Y = 0 y Z de −1 a 0. Su centro local es `(0, 0, −0.5)`. Primero se transforma ese punto con la matriz mundial original. Después se orientan los ejes del plano según la inversa de la vista completa y se compensa el origen, dejando el centro exactamente en el mismo sitio. La vista completa incluye el giro del supermercado, por lo que también funciona al verlo desde atrás.

La foto se mueve en la pantalla junto a su mueble cuando se gira el supermercado, como cualquier objeto 3D. No se desliza respecto a su anclaje ni se desplaza para dejar espacio a otros productos.

```ts
import { mat4, vec3 } from 'gl-matrix';

// Conserva el centro y las dimensiones del OBJ; solo cambia su orientación.
export function orientarFotoHaciaCamara(mundo: mat4, vista: mat4): mat4 {
  const camara = mat4.invert(mat4.create(), vista);
  if (!camara) return mat4.clone(mundo);
  // pin.obj ocupa X [-.5,.5], Y 0, Z [-1,0]. Su centro local es (0,0,-.5).
  const centro = vec3.transformMat4(vec3.create(), vec3.fromValues(0, 0, -.5), mundo);
  const ancho = Math.hypot(mundo[0], mundo[1], mundo[2]);
  const alto = Math.hypot(mundo[8], mundo[9], mundo[10]);
  const profundidad = Math.hypot(mundo[4], mundo[5], mundo[6]);
  const resultado = mat4.create();
  for (let i = 0; i < 3; i++) {
    resultado[i] = camara[i] * ancho;
    resultado[4 + i] = -camara[8 + i] * profundidad;
    resultado[8 + i] = camara[4 + i] * alto;
    resultado[12 + i] = centro[i] + camara[4 + i] * alto / 2;
  }
  return resultado;
}
```

En `Malla.ts`, antes de multiplicar vista por modelo:

```ts
if (this.nombre.startsWith('pin')) {
  mat4.copy(modelMatrix, orientarFotoHaciaCamara(this.matTrans, this.viewMatrix));
}
```

El nombre utiliza el `title` nativo del canvas. Se lee el ID con el pase de color existente solo después de 150 ms sin movimiento del ratón, y se limpia al salir o empezar a arrastrar. En móvil, tocar conserva la apertura de la ficha en el drawer. El mapa de nombres se vacía al quitar los pines o cerrar la escena.

## Verificación

- Build móvil correcto (`93f71785c71df357`), lint dirigido y detector sin hallazgos en los tres TS. La comprobación de diseño de TS no valida por sí sola el contenido WebGL.
- 30 comprobaciones de Chrome: nodos hijos de muebles, centro fijo, orientación frontal, matrices intactas durante 360°, tamaño inicial, hover, selección real, máscara verde, eliminación/liberación de recursos, cuatro tamaños de 320 a 1440 px y salida/reentrada de Ionic.
- Diferencia máxima del centro por redondeo de matrices: menos de 0.000003 unidades del modelo. Matrices de vista y proyección idénticas antes/después en tres poses con distintos giros, zoom y desplazamiento.
- Vista inicial de 430 × 680: las tres fotos probadas ocupan aproximadamente 32–38 px CSS de ancho y alto. También se renderizaron siete productos en muebles distintos, conservando el anclaje 3D y sin overlay.
- Sin errores JavaScript/WebGL observados. Todas las escrituras de API interceptadas; no se modifica MariaDB ni la lista guardada. Archivos temporales de prueba eliminados tras verificar.

Queda pendiente la comprobación en teléfono físico. Al ser geometría del mundo, un pin puede quedar tapado por otro o por un mueble; se conserva ese comportamiento sin añadir desplazamientos o agrupaciones. La imagen de cada producto sigue siendo la que existe en el catálogo.

[Evidencia JSON](./pines-obj-frente-camara-20261204.json) · [Vista principal](./bocetos-redisenio/47-pines-obj-frontales.png) · [Vista opuesta](./bocetos-redisenio/48-pines-obj-vista-opuesta.png). Las capturas son de la aplicación real con pines temporales para la prueba.

## Diff completo de este bloque

Comparación con el código existente al iniciar este bloque, incluidos los cambios locales anteriores sin publicar. El helper nuevo aparece completo arriba.

```diff
--- antes/motor.component.ts
+++ despues/motor.component.ts
@@ -38,6 +38,7 @@ export class MotorComponent implements OnDestroy {
   private ubicaciones: TNodo[] = [];
   private listaCompra: lista[] = [];
   private numero = 0;
+  private nombresProductos = new Map<number, string>();

   //Eventos
   private rotation: any = 0;
@@ -93,6 +94,7 @@ export class MotorComponent implements OnDestroy {
     this.ubicaciones = [];
     this.listaCompra = [];
     this.numero = 0;
+    this.nombresProductos.clear();
     this.translationX = this.translationY = 0;
     this.zoomFactor = 1;
     this.isPinching = this.isRightTouchDown = this.touchMoved = false;
@@ -891,15 +893,15 @@ export class MotorComponent implements OnDestroy {
       this.limpiarEventos.push(() => canvas.removeEventListener(tipo, handler));
     };

-    const seleccionar = (touch: { clientX: number; clientY: number }) => {
-      if (!this.escenaLista || contexto.destruido) return;
+    const leerProducto = (touch: { clientX: number; clientY: number }) => {
+      if (!this.escenaLista || contexto.destruido) return -1;
       const gl = contexto.gl;
       const rect = canvas.getBoundingClientRect();
-      if (!rect.width || !rect.height) return;
+      if (!rect.width || !rect.height) return -1;
       const x = Math.floor((touch.clientX - rect.left) * gl.drawingBufferWidth / rect.width);
       const y = gl.drawingBufferHeight - 1 -
         Math.floor((touch.clientY - rect.top) * gl.drawingBufferHeight / rect.height);
-      if (x < 0 || y < 0 || x >= gl.drawingBufferWidth || y >= gl.drawingBufferHeight) return;
+      if (x < 0 || y < 0 || x >= gl.drawingBufferWidth || y >= gl.drawingBufferHeight) return -1;

       const dibujarModelos = () => {
         for (const nodo of contexto.nodos) {
@@ -924,10 +926,23 @@ export class MotorComponent implements OnDestroy {
         gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
         dibujarModelos();
       }
+      return id;
+    };
+
+    const seleccionar = (punto: { clientX: number; clientY: number }) => {
+      const id = leerProducto(punto);
       if (id > 0 && contexto.nodos.some(nodo => nodo.getID() === id)) {
         this.motorServicio.getDrawer().getProducto(String(id));
       }
     };
+    let temporizadorNombre: ReturnType<typeof setTimeout> | null = null;
+    const ocultarNombre = () => {
+      if (temporizadorNombre !== null) clearTimeout(temporizadorNombre);
+      temporizadorNombre = null;
+      canvas.removeAttribute('title');
+    };
+    registrar('pointerleave', ocultarNombre);
+    this.limpiarEventos.push(ocultarNombre);

     registrar('wheel', ((event: WheelEvent) => {
       event.preventDefault();
@@ -956,6 +971,7 @@ export class MotorComponent implements OnDestroy {
     };
     registrar('contextmenu', (event => event.preventDefault()) as EventListener);
     registrar('pointerdown', ((event: PointerEvent) => {
+      ocultarNombre();
       if (event.pointerType === 'mouse' && event.button !== 0 && event.button !== 2) return;
       event.preventDefault();
       punteros.set(event.pointerId, { x: event.clientX, y: event.clientY });
@@ -969,7 +985,17 @@ export class MotorComponent implements OnDestroy {
       }
     }) as EventListener);
     registrar('pointermove', ((event: PointerEvent) => {
-      if (!punteros.has(event.pointerId)) return;
+      if (!punteros.has(event.pointerId)) {
+        if (event.pointerType === 'mouse' && event.buttons === 0) {
+          ocultarNombre();
+          const punto = { clientX: event.clientX, clientY: event.clientY };
+          temporizadorNombre = setTimeout(() => {
+            temporizadorNombre = null;
+            if (!contexto.destruido) canvas.title = this.nombresProductos.get(leerProducto(punto)) || '';
+          }, 150);
+        }
+        return;
+      }
       event.preventDefault();
       punteros.set(event.pointerId, { x: event.clientX, y: event.clientY });
       if (punteros.size >= 2) {
@@ -1062,6 +1088,7 @@ export class MotorComponent implements OnDestroy {
   }

   eliminarTodosPines(){
+    this.nombresProductos.clear();
     for(let i = this.contexto.nodos.length - 1; i >= 3; i--){
       const nodo = this.contexto.nodos[i];
       const entidad = nodo.getEntidad();
@@ -1077,6 +1104,7 @@ export class MotorComponent implements OnDestroy {
   }

   eliminarPin(idProd: number){
+    this.nombresProductos.delete(idProd);
     for(let i = 3; i < this.contexto.nodos.length; i++){
       const nodo = this.contexto.nodos[i];
       const entidad = nodo.getEntidad();
@@ -1114,6 +1142,7 @@ export class MotorComponent implements OnDestroy {
       const entidad = nodo.getEntidad();
       const recMalla = entidad.getRecursoMalla();
       if(nodo.getComprado() && recMalla.getNombre().startsWith('pin')){
+        this.nombresProductos.delete(nodo.getID());
         for(const malla of recMalla.mallas){ malla.deleteBuffers(); }
         this.contexto.gestorRecursos.borrarRecursos(recMalla, recMalla.mallas, entidad.recursoMalla.getNombre(), entidad.recursoTextura.getNombre());
         nodo.getPadre()!.eliminarHijo(nodo);
@@ -1133,11 +1162,11 @@ export class MotorComponent implements OnDestroy {
     mat4.scale(matriz, matriz, [grupo[3], grupo[3], grupo[3]]);
     // La foto cuelga desde su origen: conserva un hueco libre sobre el mueble más alto.
     const separacion = Math.max(grupo[0] - grupo[1] - grupo[5], 0.12);
-    const altura = grupo[5] * mueble.getEscalado()[1] / grupo[3] + separacion + grupo[1] * 1.25;
+    const altura = grupo[5] * mueble.getEscalado()[1] / grupo[3] + separacion + grupo[1] * 2;
     mat4.translate(matriz, matriz, [0, altura, 0]);
     mat4.rotateX(matriz, matriz, -Math.PI / 2);
     mat4.rotateZ(matriz, matriz, grupo[2] * Math.PI / 180);
-    const escalaFoto = grupo[1] * 1.25;
+    const escalaFoto = grupo[1] * 2;
     mat4.scale(matriz, matriz, [escalaFoto, escalaFoto, escalaFoto]);

     // Compensa el escalado no uniforme y el giro del frigorífico: la foto mantiene su proporción.
@@ -1163,6 +1192,7 @@ export class MotorComponent implements OnDestroy {
         });

       if (!Number.isInteger(valor) || !ubicaciones[valor]) { continue; }
+      this.nombresProductos.set(Number(producto.productos.id), producto.productos.nombre || 'Producto');
       const matriz = this.transformacionPin(valor);
       const pin = await contexto.crearModelo(
         ubicaciones[valor], glMatrix.vec3.create(), glMatrix.vec3.create(), glMatrix.vec3.fromValues(1, 1, 1),
```

```diff
--- antes/Malla.ts
+++ despues/Malla.ts
@@ -4,6 +4,7 @@ import { motor } from '../../components/motor/motor.component';
 import type { TMotorTAG } from '../scene/TMotorTAG';
 import type { TRecursoTextura } from '../resources/TRecursoTextura';
 import { CAMPO_VISION } from './encuadre-estable';
+import { orientarFotoHaciaCamara } from './foto-hacia-camara';
 export class Malla {
     public comprado = false;
     private mesh: any;
@@ -185,6 +186,10 @@ export class Malla {
             return;
         }*/

+        if (this.nombre.startsWith('pin')) {
+            mat4.copy(modelMatrix, orientarFotoHaciaCamara(this.matTrans, this.viewMatrix));
+        }
+
         let modelViewMatrix = mat4.create();
         mat4.multiply(modelViewMatrix, this.viewMatrix, modelMatrix);
```
