# Buscador móvil: entrada y selección — 03/12/2026

Estado: aprobado por el usuario para commit y push en la rama `local`.

La vista sin texto se completa posteriormente con [los favoritos recuperados](./favoritos-buscador-20261203.md). El diff y las capturas de este documento conservan la instantánea anterior a esa recuperación.

## Diagnóstico

El ion-searchbar no enlazaba su valor a valueBusquedaInput, por lo que limpiar el estado interno no vaciaba el campo. mostrarBusqueda se activaba únicamente tras escribir una consulta: tocar el buscador ampliaba el panel pero seguía mostrando la compra. Además, seleccionar con escritura pendiente podía conservar el foco del input.

## Comportamiento corregido

- Tocar o enfocar el buscador abre inmediatamente la búsqueda y oculta la lista de compra, antes de escribir.
- Sin texto se muestra «Escribe el nombre de un producto». El aviso de que no hay resultados solo aparece después de consultar un término.
- Borrar el texto manualmente mantiene abierto el buscador, sin consultar un término vacío o formado por espacios.
- Seleccionar un producto limpia el campo, cancela la petición pendiente y libera el foco para cerrar el teclado. La ficha conserva sus acciones.
- «Cancelar» vacía el campo y recupera la lista. Los eventos retrasados por el debounce no reabren una búsqueda cancelada o seleccionada.

## Código y motivos

Únicamente se modifican [drawer.component.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts) y [drawer.component.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html) en este ajuste. Se reutilizan valueBusquedaInput, mostrarBusqueda, getProducto, getBusquedaProducto y borrarBusqueda. No se añaden métodos, componentes ni dependencias. Los estilos y las medidas aprobadas se conservan.

El diff siguiente compara con el estado pendiente anterior a esta petición; muestra solo esta corrección del buscador.

```diff
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
index 33a8df7..5dbb797 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
@@ -426,6 +426,8 @@ export class DrawerComponent implements AfterViewInit, OnInit, OnDestroy {
   }

   getProducto(idProd: string) {
+    this.borrarBusqueda();
+    this.buscadorSuperior.nativeElement.querySelector('input')?.blur();
     this.fichaPendiente?.unsubscribe();
     if (this.frameGrafico !== null) cancelAnimationFrame(this.frameGrafico);
     this.seleccionado = true;
@@ -611,11 +613,13 @@ export class DrawerComponent implements AfterViewInit, OnInit, OnDestroy {
   }

   getBusquedaProducto(event: any) {
+    // Ignorar eventos con debounce que lleguen después de cancelar o seleccionar.
+    if (!this.mostrarBusqueda) return;
     this.busquedaPendiente?.unsubscribe();
-    const query = String(event || '').trim().toLowerCase();
+    this.valueBusquedaInput = String(event || '');
+    const query = this.valueBusquedaInput.trim().toLowerCase();
     this.avisoError = '';
-    if (!query) { this.borrarBusqueda(); return; }
-    this.mostrarBusqueda = true;
+    if (!query) { this.buscando = false; this.productos = []; return; }
     this.buscando = true;
     this.busquedaPendiente = this.productosService.getBusquedaProducto(query).pipe(takeUntil(this.destruir$)).subscribe({
       next: res => { this.buscando = false; this.productos = res.productos || []; this.compararListaBusqueda(); },
@@ -626,6 +630,7 @@ export class DrawerComponent implements AfterViewInit, OnInit, OnDestroy {
   mostrarBusqueda = false;
   borrarBusqueda() {
     this.busquedaPendiente?.unsubscribe();
+    this.valueBusquedaInput = '';
     this.mostrarBusqueda = false;
     this.buscando = false;
     this.productos = [];
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
index a2e1d7e..337245b 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
@@ -36,8 +36,8 @@
   </div>>
 </div>
         <div class="drawer-header buscador-superior" #buscadorSuperior>
-          <ion-searchbar (ionInput)="getBusquedaProducto($event.detail.value)" [debounce]="50" show-clear-button="never" show-cancel-button="focus" cancel-button-text="Cancelar"
-            aria-label="Buscar un producto" placeholder="Buscar un producto" class="buscador" (ionFocus)="EliminarProductoSelect(); toggleDrawer2(1)" (ionCancel)="borrarBusqueda();">
+          <ion-searchbar [value]="valueBusquedaInput" (ionInput)="getBusquedaProducto($event.detail.value)" [debounce]="50" show-clear-button="never" show-cancel-button="focus" cancel-button-text="Cancelar"
+            aria-label="Buscar un producto" placeholder="Buscar un producto" class="buscador" (ionFocus)="EliminarProductoSelect(); mostrarBusqueda = true; toggleDrawer2(1)" (ionCancel)="borrarBusqueda();">
           </ion-searchbar>


@@ -62,8 +62,9 @@
     <div class="contenido-drawer">
       <div class="contenido-buscador" *ngIf="!productoSelect" [@fadeAnimation]>

+        <p class="estado-vacio" *ngIf="mostrarBusqueda && !valueBusquedaInput.trim()">Escribe el nombre de un producto.</p>
         <p class="estado-vacio" *ngIf="mostrarBusqueda && buscando" role="status">Buscando productos…</p>
-        <p class="estado-vacio" *ngIf="mostrarBusqueda && !buscando && !productos.length && !avisoError">No se han encontrado productos.</p>
+        <p class="estado-vacio" *ngIf="mostrarBusqueda && valueBusquedaInput.trim() && !buscando && !productos.length && !avisoError">No se han encontrado productos.</p>
         <div *ngIf="mostrarBusqueda && !buscando">
           <div *ngFor="let producto of productos" class="producto-container" (click)="buscado(producto)">
             <button type="button" class="navegador-producto" (click)="getProducto(producto.id)">
```

## Validación

Compilación móvil de producción y lint correctos. Las 27 comprobaciones en Chrome cubren: entrada sin texto, resultados, Enter, borrado manual, espacios, consulta sin coincidencias, error y recuperación, selección y limpieza, cierre de ficha, cancelación con una petición en curso, escritura pendiente y búsqueda desde una ficha. Se comprueba también que la lista conserva su orden y sus dos estados comprados sin tick.

Probado en 320 × 640, 390 × 844, 430 × 932 y 1280 × 900: buscador visible sin desbordamientos y campo vacío después de seleccionar. Sin errores JavaScript ni recursos fallidos. La respuesta 503 de búsqueda se simula intencionadamente para verificar el aviso de error.

Las pruebas usan una previsualización independiente de la compilación real, API simulada y fotografías originales. No se conecta a MariaDB, no se cambian API, motor, orientación, favoritos ni métodos restantes. El SCSS coincide con el estado aprobado anterior a esta petición. El teclado físico queda pendiente de prueba en el teléfono del usuario; en navegador se comprueba la liberación del foco.

El detector de diseño se ejecuta una vez sobre el HTML final: conserva tres avisos que no reconocen [src] de Angular y uno que no resuelve la jerarquía del SCSS. Se contrastan con las fotos cargadas y las capturas reales, sin desactivar reglas. Guiones temporales retirados y previsualización cerrada al terminar; no se guardan tests en el proyecto.

## Capturas y prueba manual

[Buscador vacío](./bocetos-redisenio/22-buscador-vacio.png) · [Resultados](./bocetos-redisenio/23-buscador-resultados.png) · [Selección con el campo limpio](./bocetos-redisenio/24-buscador-seleccion.png) · [Evidencia](./buscador-movil-20261203.json).

Con los servicios locales habituales, abre http://127.0.0.1:4201/home. Toca el campo: debe desaparecer la compra incluso sin escribir. Busca un producto y abre su ficha: el campo debe quedar vacío. Al cerrar la ficha vuelve la lista. Vuelve a buscar y pulsa «Cancelar»: debe recuperarse la compra sin que lleguen después resultados antiguos.
