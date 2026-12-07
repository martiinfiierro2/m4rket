# Lote visual para probar las pilas

> Actualización: el [núcleo 48](./pilas-interaccion-20261207.md) elimina la paginación, refuerza la pila y bloquea la navegación al abrirla. Este informe conserva el estado anterior.

Núcleo 47 · 07/12/2026 · sin commit ni push.

Añadidos ocho productos nuevos al hueco **B5**, con la marca `Demo m4rket`, categoría `Pruebas pilas` y prefijo `PRUEBA PILAS ·`. Los ocho están en la lista de la cuenta habitual utilizada en esta instalación; sus tres artículos anteriores se conservan (once en total). También se han añadido a la cuenta pública `usuario@m4rket.test` para comprobarlos mediante el login normal.

| Producto | Imagen | Cantidad | Estado |
| --- | --- | ---: | --- |
| PRUEBA PILAS · Café molido | Generada con imagegen | 1 | Pendiente |
| PRUEBA PILAS · Zumo de naranja | Generada con imagegen | 1 | Pendiente |
| PRUEBA PILAS · Arroz redondo | Generada con imagegen | 2 | Comprado |
| PRUEBA PILAS · Cereales de avena | Generada con imagegen | 1 | Pendiente |
| PRUEBA PILAS · Patatas clásicas | Foto recuperada | 1 | Pendiente |
| PRUEBA PILAS · Patatas campesinas | Foto recuperada | 1 | Comprado |
| PRUEBA PILAS · Chocolate negro | Foto recuperada | 1 | Pendiente |
| PRUEBA PILAS · Magdalenas | Foto recuperada | 1 | Pendiente |

Las cuatro imágenes nuevas son PNG de café, zumo, arroz y avena, guardadas en `uploads/fotoproducto/prueba-pilas-20261207-*.png`. Se conservan los originales generados; no se sustituyen fotos anteriores. Los valores de catálogo y nutrición de este lote son ficticios.

## Probarlo

Recarga la app del puerto 4201 con tu cuenta habitual. En el mapa aparecerá la pila con «8» sobre B5. Al tocarla se muestran cuatro fotos y los botones para pasar entre las dos páginas. Arroz y patatas campesinas llevan la máscara verde; las dos unidades de arroz siguen contando como un solo producto.

La verificación del navegador usó el login normal de la cuenta demo y bloqueó escrituras durante el recorrido. Pasaron ocho comprobaciones: tamaño de grupo, picking, ambas páginas, cuatro imágenes HTTP 200 y ausencia de errores JavaScript/WebGL. La lista personal se comprobó directamente en la base, sin abrir una sesión técnica en esa cuenta. [Evidencia](./demo-pilas-20261207.json).

## Repetir y retirar

El lote ya está preparado en esta máquina. Para crearlo en otra base local de demostración, después de importar el esquema:

```sql
SOURCE C:/ruta/m4rket/database/demo-pilas-20261207.sql;
```

[SQL opcional del lote](../database/demo-pilas-20261207.sql). Busca los productos por nombre, conserva los existentes y solo añade a la cuenta demo. Los datos de la cuenta personal no se incluyen en el SQL portable. La base local no se sube con Git.

En esta máquina se guardaron los IDs y relaciones en `.local/demo-pilas-20261207.json`; `.local/retirar-demo-pilas-20261207.sql` elimina únicamente estos ocho productos, comprobando IDs y marca/categoría/prefijo. Sus asignaciones y filas de lista se retiran por cascada. El script conserva las imágenes para reutilizarlas. También pueden eliminarse buscando «PRUEBA PILAS» en el panel.

Sin cambios de lógica, esquema o dependencias. Se conservan las ediciones pendientes de los núcleos 45 y 46.

[Pila cerrada](./demo-pilas-20261207/01-pila-8.png) · [Primera página](./demo-pilas-20261207/02-pagina-1.png) · [Segunda página](./demo-pilas-20261207/03-pagina-2.png).
