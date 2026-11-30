# Motor 3D: carga de imágenes y bucles de dibujo

Bloque 15, 30/11/2026. Rama `local`. Commit: `fix(motor): estabilizar la carga de texturas y el dibujo`.

## Problema y resultado

La descarga de una textura terminaba antes de que el navegador decodificase su imagen y la subiese a WebGL. Además, cada recorrido de una malla volvía a cargar la textura e iniciaba otro bucle de dibujo. Las URL Blob y las texturas de los pines eliminados quedaban sin liberar.

Ahora cada malla espera la imagen, la sube a WebGL y mantiene un único bucle. Los recorridos posteriores actualizan su transformación sin descargar ni preparar de nuevo la misma foto. Los errores dejan una textura temporal válida y permiten reintentar en un recorrido posterior. Esta corrección resuelve esos casos de carga; no equivale a haber resuelto todos los problemas del motor.

## Cambios de código

- `TRecursoTextura.ts`: comparte la descarga pendiente y el Blob por recurso, archivo y origen local/API. Lee el token vigente al iniciar una descarga, con la misma prioridad sesión/local que los servicios existentes. Codifica el nombre del archivo. Descarta descargas fallidas e imágenes no decodificables para permitir reintentos.
- `Malla.ts`: espera `Image.onload` y gestiona `onerror`; revoca la URL Blob en ambos casos. Solo entrega una textura después de subirla a WebGL. Las fotos usan filtrado lineal y bordes sin repetición; las imágenes de dimensiones potencia de dos generan mipmaps.
- Conserva un solo `requestAnimationFrame` pendiente por malla. Al eliminarla cancela ese callback, elimina su textura y libera los buffers existentes. Una carga tardía no revive una malla eliminada ni sustituye una foto más reciente.
- La malla conserva su instancia de motor durante su vida, en lugar de consultar otra vez la variable global en cada dibujo. Su constructor sigue admitiendo los dos argumentos originales.
- Añadidas 14 pruebas de regresión: seis de descarga/caché/sesión y ocho de decodificación, concurrencia, reintento, liberación, sustitución y muestreo de texturas. No se añaden funciones de compra ni endpoints.

## Verificación

Entorno: Node 24.15.0, Chrome 158 en Windows, vista de 390 × 844. Se usaron una API y un esquema MariaDB demo temporales. La base de trabajo no se reimportó.

| Comprobación | Resultado |
| --- | --- |
| Suite Ionic completa | 15/15 correctas, incluido el test original |
| ESLint de los dos archivos y sus dos specs | Sin errores ni avisos |
| Build de producción móvil | Correcto; hash `e9d5a565ca26ba61` |
| Carga normal | 41 ubicaciones, 4 pines, 55 mallas con su bucle |
| Diez recorridos adicionales | Mismas 55 subidas; mismas 2 descargas de fotos desde el motor |
| Quitar compras desde la interfaz | 3 pines y 54 mallas/bucles; conserva las 41 ubicaciones |
| Control de giro | Responde y vuelve a dibujar |
| Decodificación retenida artificialmente | 54 imágenes esperando; ninguna subida ni inicio de dibujo prematuro |
| Liberación de las imágenes retenidas | 54 subidas, ninguna URL Blob pendiente |
| Foto de producto dañada con HTTP 200 | Solo una malla usa textura temporal; mapa operativo, sin rechazo sin gestionar |
| Respuesta corregida y nuevo recorrido | Foto recuperada, sin aumentar los 54 bucles |

No hubo subidas de imágenes sin decodificar ni rechazos sin gestionar en esos recorridos. El build conserva los 20 avisos CSS de Ionic ya presentes. No se han actualizado Angular, Ionic ni dependencias.

Las dos descargas de foto del motor corresponden a dos nombres distintos usados por los cuatro pines demo. Las imágenes HTML del buscador y los favoritos utilizan sus propias peticiones; el recuento no representa todo el tráfico de la app.

Comandos desde `frontend/user-view/VersionMovil`, con `CHROME_BIN` apuntando a Chrome:

```powershell
node node_modules/@angular/cli/bin/ng.js test --watch=false --browsers=ChromeHeadless --progress=false
node node_modules/eslint/bin/eslint.js src/app/components/motor/clases/Malla.ts src/app/components/motor/clases/TRecursoTextura.ts src/app/components/motor/clases/Malla.spec.ts src/app/components/motor/clases/TRecursoTextura.spec.ts
```

Build desde la raíz: `npm run build:mobile`. La [evidencia JSON](./motor-carga-20261130.json) contiene los resultados sin credenciales.

Al terminar se comprobaron los mismos recuentos en las diez tablas de trabajo (7 usuarios, 16 productos y 41 ubicaciones, entre otros). Se eliminó exclusivamente el esquema temporal de pruebas y se cerraron el navegador, Ionic, la API y el MariaDB iniciados por esta verificación, restaurando el estado inicial detenido. La configuración privada se conserva.

## Límites y siguientes bloques

Este bloque mantiene el reparto en un bucle por malla. Quedan por revisar la inicialización cuando falta WebGL o falla un modelo/shader, el ciclo de vida al salir y volver a la pantalla, la creación repetida de buffers y la posibilidad de un único bucle global. La prueba de Chrome no acredita rendimiento fluido en un teléfono real.

La distribución, los modelos, la iluminación y los shaders originales siguen pendientes de su bloque visual. El filtrado de fotografías mejora su muestreo, pero no reemplaza la imagen negra de `no-imagen.png` por una fotografía que no existe. El reintento técnico ocurre cuando se vuelve a recorrer la escena; todavía no hay un botón ni un estado visual de recuperación.

Decisiones confirmadas por el usuario:

- «Slider» significa **panel inferior arrastrable**, no el control horizontal de giro.
- Las estadísticas deben revisarse/completarse en el **panel web** y añadirse también a la **app móvil**. Falta concretar sus métricas y qué datos verá cada usuario antes de implementar esa función.
- Continúa el trabajo por bloques, con README, commit y push por bloque en `local`. Se consultarán las decisiones de producto o los cambios grandes.

Siguen disponibles los [bocetos de app, web y administración](./bocetos-redisenio/LEEME.md), las [referencias A y C del supermercado](./bocetos-mapa/LEEME.md) y el [diagnóstico general](./diagnostico-fullstack-20261128.md). No se ha elegido ni aplicado aún un rediseño completo.

## Referencias técnicas

Se ha contrastado la secuencia de carga y muestreo con [Using textures in WebGL (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/Tutorial/Using_textures_in_WebGL), y la liberación de referencias con [URL.revokeObjectURL (MDN)](https://developer.mozilla.org/en-US/docs/Web/API/URL/revokeObjectURL_static). Para revisar la duplicación de trabajo por frame se aplicaron los criterios de la skill local `animation-performance`.
