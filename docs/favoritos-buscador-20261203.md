# Favoritos en el buscador móvil — 03/12/2026

Estado: aprobado por el usuario para commit y push en la rama `local`.

## Comportamiento

- Pantalla habitual: tu lista de compra, con los comprados al final.
- Abrir el buscador sin texto: «Búsquedas favoritas», con los productos que ya carga el código conservado.
- Escribir: los resultados sustituyen a los favoritos. Borrar el texto vuelve a mostrar favoritos, sin consultar una búsqueda vacía.
- Seleccionar: se abre la ficha y se limpia el campo. «Cancelar» recupera la lista.
- Sin historial: el aviso «Tus búsquedas frecuentes aparecerán aquí» aparece dentro del buscador, sin mezclarse con la compra.

## Procedencia de los favoritos

La lógica existente obtiene hasta cinco productos más buscados por ese usuario durante los últimos 30 días. Se reutilizan favoritos, fechasDefecto, getContadoresMasBuscados y compararListaFavoritos. El endpoint de contadores conserva su agrupación, orden y límite; no se modifica la API ni el cálculo.

Se conservan los momentos actuales de carga: inicio y después de añadir un producto. Tocar el buscador reutiliza esos datos, sin añadir una consulta nueva en cada apertura. Las cantidades y la pertenencia a la compra se sincronizan mediante la lógica existente.

## Código y motivo

Solo se modifica [drawer.component.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html). El encabezado distingue favoritos y resultados según haya texto. El mismo ngFor usa favoritos si el campo está vacío, y productos si contiene una consulta. Así ambas vistas comparten foto, precio, acceso a ficha y controles existentes, sin duplicar filas ni añadir métodos.

El aviso de historial vacío se retira de la lista de compra y se vincula al buscador sin favoritos. TypeScript, estilos, medidas de las filas y motor permanecen iguales al estado anterior a esta petición.

El diff siguiente compara con el estado pendiente del buscador antes de esta recuperación.

```diff
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
index 337245b..1006c7d 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
@@ -57,16 +57,16 @@
       [attr.aria-expanded]="position !== 3" aria-label="Cambiar altura del panel de productos">
       <span class="drawer-pull" aria-hidden="true"></span>
     </button>
-    <div class="recientes cabecera-panel" *ngIf="!productoSelect"><p>{{ mostrarBusqueda ? 'Resultados' : 'Tu Lista' }}</p></div>
+    <div class="recientes cabecera-panel" *ngIf="!productoSelect"><p>{{ mostrarBusqueda ? (valueBusquedaInput.trim() ? 'Resultados' : 'Búsquedas favoritas') : 'Tu Lista' }}</p></div>
     <p *ngIf="avisoError" class="aviso-drawer" role="alert">{{ avisoError }}</p>
     <div class="contenido-drawer">
       <div class="contenido-buscador" *ngIf="!productoSelect" [@fadeAnimation]>

-        <p class="estado-vacio" *ngIf="mostrarBusqueda && !valueBusquedaInput.trim()">Escribe el nombre de un producto.</p>
+        <p class="estado-vacio" *ngIf="mostrarBusqueda && !valueBusquedaInput.trim() && !favoritos.length && !avisoError">Tus búsquedas frecuentes aparecerán aquí.</p>
         <p class="estado-vacio" *ngIf="mostrarBusqueda && buscando" role="status">Buscando productos…</p>
         <p class="estado-vacio" *ngIf="mostrarBusqueda && valueBusquedaInput.trim() && !buscando && !productos.length && !avisoError">No se han encontrado productos.</p>
         <div *ngIf="mostrarBusqueda && !buscando">
-          <div *ngFor="let producto of productos" class="producto-container" (click)="buscado(producto)">
+          <div *ngFor="let producto of (valueBusquedaInput.trim() ? productos : favoritos)" class="producto-container" (click)="buscado(producto)">
             <button type="button" class="navegador-producto" (click)="getProducto(producto.id)">
                 <img [src]="urlFotoProducto + producto.foto + '?token=' +tokenUsuario" [alt]="producto.nombre" />
                <div class="product-text">
@@ -95,7 +95,7 @@
           </div>
         </div>
         <div class="recientes" *ngIf="!mostrarBusqueda">
-        <p class="estado-vacio" *ngIf="!favoritos.length">Tus búsquedas frecuentes aparecerán aquí.</p>
+

         <ng-container *ngIf="productosLista.length > 0; else listaVacia">
           <div *ngFor="let producto of productosLista" class="producto-container producto-lista"
```

## Validación

Compilación móvil de producción correcta. Las 29 comprobaciones en Chrome revisan la separación entre compra/favoritos/resultados, orden del ranking y ausencia de duplicados, apertura de ficha, cantidades, añadir y eliminar de la compra sin perder la sugerencia, limpieza del campo, cancelación con petición pendiente, errores, falta de coincidencias e historial vacío.

Revisadas anchuras de 320, 390, 430 y 1280 px: sin desbordamientos horizontales. La lista conserva sus comprados, su agrupación y la ausencia del tick. Sin errores de JavaScript o recursos fallidos. Los datos se simulan sobre la compilación real y se usan fotografías originales; las pruebas no acceden a MariaDB.

El detector estático se ejecuta una vez sobre el HTML final: conserva tres avisos que no reconocen [src] de Angular y uno que no resuelve la jerarquía del SCSS. Se contrastan con las capturas reales, sin desactivar reglas. No se añaden dependencias ni tests permanentes. Los guiones temporales se retiran y la previsualización se cierra al terminar.

## Capturas y prueba manual

[Favoritos recuperados](./bocetos-redisenio/25-favoritos-buscador.png) · [Sin historial](./bocetos-redisenio/26-favoritos-vacio.png) · [Vista de 320 px](./bocetos-redisenio/27-favoritos-320.png) · [Evidencia](./favoritos-buscador-20261203.json).

Con los servicios locales habituales, abre http://127.0.0.1:4201/home y toca el buscador. Si la cuenta tiene historial, aparecen sus favoritos. Escribe para consultar productos; borra para recuperar las sugerencias. Abre una ficha o añade un favorito y comprueba que la lista y las cantidades siguen sincronizadas. La prueba en teléfono físico queda pendiente del usuario.
