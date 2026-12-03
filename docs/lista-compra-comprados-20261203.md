# Lista de compra: pendientes y comprados — 03/12/2026

La documentación y los enlaces aprobados se publicaron primero en origin/local, commit `c38c5b68`. Los cambios de este bloque están aprobados por el usuario para commit y push en la rama `local`.

## Resultado

Los productos pendientes aparecen primero y los comprados al final. Dentro de cada grupo se conserva el orden que devuelve la API. Es un orden visual: no cambia el orden guardado ni requiere nuevas peticiones.

Los comprados tienen fondo verde suave y nombre tachado. Se conserva el texto «Comprado», sin tick. El precio y la foto siguen siendo legibles; se puede abrir la ficha, cambiar cantidades, eliminar y desmarcar. Al desmarcar se retiran estos estilos y el producto vuelve al grupo de pendientes.

## Corrección de dimensiones solicitada

El estilo inicial añadía 8 px arriba y abajo a la fila comprada, y el botón tenía un formato distinto por el icono. Se retiran esos márgenes y el tick. Los dos botones de estado comparten display, altura de 44 px, padding y borde, con reglas limitadas a la lista. Se reserva además el borde inferior de 1 px en la última fila para que ordenar un producto al final no altere su altura.

El tamaño se mantiene al marcar y desmarcar; la adaptación existente a cada anchura de pantalla sigue funcionando. La lógica TypeScript de agrupación no se modifica en esta corrección.

## Archivos y motivos

| Archivo del drawer | Cambio |
| --- | --- |
| [drawer.component.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts) | Ordena productosLista después de aplicar el estado real de la lista. El comparador coloca false (0) antes que true (1). Sin cambios adicionales en la corrección de tamaño. |
| [drawer.component.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html) | Vincula las clases de lista y comprado solo en la vista de lista; etiquetas accesibles para marcar/desmarcar. Se retira el icono. |
| [drawer.component.scss](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss) | Fondo verde, nombre tachado y cantidades claras. Ambos estados conservan las mismas dimensiones y márgenes; la última fila mantiene el espacio del borde. |

## Código exacto modificado

El diff siguiente conserva la instantánea de este bloque antes del ajuste posterior del buscador y compara con el commit documental ya publicado. Los cambios posteriores están en [Buscador móvil](./buscador-movil-20261203.md).

```diff
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
index 27c11379..a2e1d7e0 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
@@ -97,7 +97,8 @@
         <p class="estado-vacio" *ngIf="!favoritos.length">Tus búsquedas frecuentes aparecerán aquí.</p>

         <ng-container *ngIf="productosLista.length > 0; else listaVacia">
-          <div *ngFor="let producto of productosLista" class="producto-container">
+          <div *ngFor="let producto of productosLista" class="producto-container producto-lista"
+            [class.producto-comprado]="producto.comprado">
             <button type="button" class="navegador-producto" (click)="getProducto(producto.id)">
                 <img [src]="urlFotoProducto + producto.foto + '?token=' +tokenUsuario" [alt]="producto.nombre" />
               <div class="product-text">
@@ -110,8 +111,14 @@
                 <ion-icon class="add-button" name="add-outline"></ion-icon>
               </button>
               <div>
-                <button *ngIf="!producto.comprado" class="marcarcompradoF" (click)="marcarComprado(producto)">Pendiente</button>
-                <button *ngIf="producto.comprado" class="marcarcomprado" (click)="eliminarComprado(producto)">Comprado</button>
+                <button type="button" *ngIf="!producto.comprado" class="marcarcompradoF"
+                  [attr.aria-label]="'Marcar ' + producto.nombre + ' como comprado'" aria-pressed="false"
+                  (click)="marcarComprado(producto)">Pendiente</button>
+                <button type="button" *ngIf="producto.comprado" class="marcarcomprado"
+                  [attr.aria-label]="'Marcar ' + producto.nombre + ' como pendiente'" aria-pressed="true"
+                  (click)="eliminarComprado(producto)">
+                  Comprado
+                </button>
               </div>
               <div *ngIf="producto.enListaCompra" class="add2">
                 <button type="button" aria-label="Reducir cantidad" (click)="decrementar(producto)">
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss
index 89192b87..b6bd65e4 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss
@@ -460,3 +460,31 @@ ion-searchbar.buscador.searchbar-has-focus { border-color: var(--m4-acento); }
   .producto-container { grid-template-columns: minmax(0, 1fr); gap: 12px; }
   .product-buttons { justify-self: end; }
 }
+
+// Los productos comprados permanecen consultables y conservan sus acciones.
+.producto-comprado {
+  border-bottom-color: transparent;
+  border-radius: 12px;
+  background: var(--m4-control);
+}
+
+.producto-comprado .product-text h3 {
+  text-decoration: line-through;
+  text-decoration-color: var(--m4-secundario);
+}
+
+// Las dos variantes de estado ocupan exactamente el mismo espacio.
+.producto-lista .marcarcompradoF,
+.producto-lista .marcarcomprado {
+  display: block;
+  box-sizing: border-box;
+  height: 44px;
+  min-height: 44px;
+  padding: 0 16px;
+  border: 1.5px solid var(--m4-acento);
+  line-height: 20px;
+}
+
+// Reservar el borde mantiene la altura también al pasar a ser la última fila.
+.producto-lista:last-child { border-bottom: 1px solid transparent; }
+.producto-comprado .add2 { background: var(--m4-superficie); }
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
index a52de16b..33a8df76 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
@@ -421,6 +421,8 @@ export class DrawerComponent implements AfterViewInit, OnInit, OnDestroy {

     this.productosLista = respuestas.map(res => res.productos).filter(Boolean);
     this.aplicarLista(this.productosLista);
+    // Orden visual: pendientes primero; se conserva el orden dentro de cada grupo.
+    this.productosLista.sort((a, b) => Number(a.comprado) - Number(b.comprado));
   }

   getProducto(idProd: string) {
```

## Validación

Compilación móvil de producción correcta y lint del TypeScript del drawer sin errores ni avisos. El TypeScript conserva la misma huella que en la comprobación anterior. Se realizan 35 comprobaciones sobre la compilación real en Chrome, servida por una previsualización independiente y con API simulada: orden inicial y dentro de cada grupo, marcado/desmarcado, contador, cantidades, ficha, error de escritura, búsqueda, recarga y conservación de favoritos.

Se revisan 320 × 640, 390 × 844, 430 × 932 y 1280 × 900: sin desbordamientos horizontales y con la última fila alcanzable mediante scroll. En los cuatro tamaños se compara la caja antes de marcar, después de marcar y al desmarcar: misma anchura, altura y márgenes, incluido el paso a la última fila. También se comprueba la última fila cuando inicialmente todos están pendientes o todos están comprados.

| Ancho del viewport | Fila antes y después | Botón antes y después |
| --- | --- | --- |
| 320 px | 288 × 197 px | 156 × 44 px |
| 390 px | 358 × 121 px | 156 × 44 px |
| 430 px | 398 × 121 px | 156 × 44 px |
| 1280 px | 398 × 121 px dentro del marco móvil | 156 × 44 px |

Comprobados el fondo verde, el nombre tachado, el precio sin tachar y el estado accesible de los botones sin tick. Las fotografías originales cargan correctamente; sin errores de JavaScript o recursos. Se inspeccionan las capturas finales.

La revisión estática de diseño no reconoce los bindings [src] ni resuelve la jerarquía del SCSS de Angular. Sus cuatro avisos se contrastan con el resultado real, sin suprimir reglas.

No se instala ninguna dependencia ni se añaden tests al repositorio. Los guiones temporales se eliminan al terminar y la previsualización se cierra. No se conecta a MariaDB ni se modifican API, motor, orientación, favoritos o métodos restantes. El caso pendiente de fallo de una ficha tras guardar una compra, registrado en la [guía de estructura](./estructura-src-movil-20261203.md), conserva su estado; no se corrige en esta entrega.

## Capturas y prueba manual

[Vista completa](./bocetos-redisenio/20-lista-comprados.png) · [Pantalla de 320 px, desplazada hasta los comprados](./bocetos-redisenio/21-lista-comprados-320.png) · [Evidencia](./lista-compra-comprados-20261203.json).

Las capturas usan datos simulados y fotografías originales. Con los servicios locales habituales, abre http://127.0.0.1:4201/home y sube el drawer. Al pulsar «Pendiente» y confirmarse el guardado, la fila pasa al grupo inferior y cambia de color, conservando su tamaño y sin tick. Al pulsar «Comprado», vuelve al grupo superior con su aspecto normal y las mismas medidas. Recargar conserva la agrupación según los estados guardados.
