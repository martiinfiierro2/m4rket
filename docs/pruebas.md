# Pruebas y estado de la entrega local

Verificación final de organización · 07/12/2026 · rama local.

## Estado actual — núcleo 54

- Búsqueda persistente al añadir productos y consultar/cerrar fichas. Salida explícita mediante X, visible sin depender del foco.
- Compilación móvil correcta y 25/25 comprobaciones de navegador. Tres altas con una sola consulta, cantidades, eliminación/reincorporación, alta desde ficha y vuelta a Tu Lista. Favoritos y ausencia de resultados conservados; respuesta tardía descartada tras cerrar. Ratón y teclado.
- Anchuras de 320/390/1440 px: botón X de 44×44 sin desbordamientos ni solapes. Fotos cargadas y jerarquía real comprobadas para contrastar cuatro avisos del detector estático sobre bindings/estilos externos. Detector ejecutado una sola vez.
- Ningún error JavaScript. Escrituras de las pruebas simuladas solo en navegador; lista real sin cambios. No hay nuevas dependencias ni tests permanentes. Servicios del usuario conservados activos.

## Rendimiento e imágenes — núcleo 53

- Lista del usuario de trabajo vacía: 156 filas retiradas y cero restantes. Comprobados por hash el catálogo y las listas de los otros usuarios antes/después. Respaldo privado preparado.
- 164 imágenes pulidas validadas como XML, imagen de 256×256 y textura WebGL. Datos de producto conservados.
- Corrección autorizada y aplicada: RAF de mallas iniciado fuera de Angular mediante NgZone, sin cambiar controles ni dependencias. Tres archivos de ejecución y adaptación del spec existente a la nueva inyección.
- Perfilado con respuestas de lista limitadas a 0/7/160 artículos solo en el navegador: antes 2.58/2.49/44.94 s; después 2.24/2.49/9.83 s. Mediciones locales orientativas; las imágenes se pulieron entre las muestras. Ningún error JavaScript.
- Después del cambio: cero RAF de mallas dentro de Angular y cero emisiones de estabilidad por renderizado en los tres casos. Antes, 2544 por segundo con 160 artículos. Siguen presentes 320 consultas individuales de detalle para ese caso; no se ha aplicado una caché compartida.
- Compilación móvil de producción correcta. Tests 36/36: 35 existentes más una regresión temporal de inicio/pausa/reanudación/cancelación del RAF. La regresión se retiró al terminar; el spec existente de estructuras queda adaptado al constructor de MotorComponent.
- Navegador 16/16: apertura y X de cierre con clic real en el canvas; zoom/giro bloqueados al abrir; selección actualiza nombre/foto de la ficha Angular y recoge la pila; cierre de ficha; zoom, giro y desplazamiento vuelven a funcionar; RAF sigue fuera de Angular al mostrar de nuevo las tarjetas. Escrituras de API simuladas solo en esta sesión de pruebas.
- Detector de diseño sobre generador e imágenes: una ejecución, sin hallazgos. Helpers de prueba retirados al finalizar. Los servicios iniciados para las medidas se devuelven al estado detenido para evitar colisiones con npm start.

## Estado inicial del catálogo genérico — núcleo 52

- Base actual: 160 productos nuevos y cuatro por cada una de las 40 ubicaciones. Lista personal y demo completas. Usuarios, ubicaciones, campañas y 451 eventos históricos conservados.
- SQL de instalación: 164 productos y 41 ubicaciones. 25 comprobaciones correctas con MariaDB aislada: cuatro por hueco, nombres únicos, relaciones, dos importaciones, sustitución y rollback exacto.
- 164 SVG comprobados como XML, imagen de 256×256 y textura WebGL. El motor y la API utilizan sus métodos existentes; no hay cambios de código de interfaz/servidor ni dependencias.
- Navegador: 54 comprobaciones correctas. Cuarenta pilas abiertas/cerradas con cuatro fotos y X, selección real, bloqueo/restauración del zoom, ficha con imagen, catálogo de administración y panel estadístico. Sin errores JavaScript ni peticiones API fallidas.
- Carga inicial observada: 46.6 s con los 160 artículos. Mediana de frame: 16.7 ms en esta sesión de Chrome de escritorio. Los listados muestran todos los artículos por petición del usuario.
- El historial estadístico anterior se conserva con sus IDs originales; los rankings pueden indicar «Producto eliminado». Las campañas se conservan y sus vínculos con los productos retirados desaparecen. Respaldo de datos/fotos en .local/respaldos-catalogo.
- Los 39 tests y las dos compilaciones del bloque de organización siguen siendo la última verificación del código de la app/API. Este bloque modifica datos, imágenes y su generador; comprueba el SQL y el funcionamiento real sin repetir aquellas suites.

## Comprobación de organización previa — núcleo 51

| Área | Resultado |
| --- | --- |
| Build web de producción | Correcto, generado desde los comandos de la raíz |
| Build Ionic de producción | Correcto, generado desde los comandos de la raíz |
| Tests existentes de la web | 4/4 correctos |
| Tests existentes de Ionic | 35/35 correctos |
| Código y recursos activos respecto al commit efff0c3e | Conservados; la limpieza elimina salidas y material sin uso |
| Navegación local y capturas actuales | Supermercado, pila de ocho, lista, ficha, web, productos, estadísticas, ubicaciones y promociones disponibles |
| Filtro de promociones | Búsqueda sin coincidencias y restauración del listado comprobadas con la API local |
| Enlaces Markdown | 55 referencias locales comprobadas, sin destinos ausentes |
| Credenciales y artefactos privados | Fuera de los archivos preparados para Git; no se detectaron tokens literales en los archivos de texto revisados |

Las compilaciones conservan los avisos previos de tamaños, CSS y CommonJS. Los tests del ejemplo Angular se han corregido; no quedan los dos fallos web detectados en la auditoría anterior. Se usan Chrome Headless para los tests y Chrome de escritorio para las capturas. No se han ejecutado pruebas en teléfono físico ni builds nativas, conforme al alcance solicitado.

Las capturas usan las cuentas demo y los datos locales. Se interceptan las escrituras de la sesión de captura para conservar las listas y el historial de actividad. Esta organización no importa SQL, no cambia el esquema ni modifica la base de trabajo. Los scripts de comprobación se retiran tras ejecutarlos; se conservan los specs originales.

## Comprobaciones de los bloques funcionales

Los resultados siguientes pertenecen a etapas anteriores de la misma recuperación; no se suman como si fueran una única suite final:

| Bloque | Evidencia previa |
| --- | --- |
| Auditoría general, núcleo 45 | API 101/101 e imágenes 16/16; navegador Ionic 53/53. Encontró el buscador de promociones y dos tests web, corregidos después. |
| Pilas por ubicación, núcleo 46 | 48 tests y 130 comprobaciones de navegador con 1, 2, 3 y 20 productos, eliminación, compra y cargas tardías. |
| Despliegue completo y bloqueo, núcleo 48 | 45 tests y 85 comprobaciones, incluidas rueda, arrastre y pellizco emulados. |
| Pila compacta y orden, núcleo 49 | 43 tests y 23 comprobaciones; respuesta desordenada de API, orden de alta y recarga. |
| Promociones y tests web, núcleo 50 | 4 tests originales y 9 temporales; 49 comprobaciones con MariaDB separada y 27 de navegador. Base temporal retirada y diez tablas de trabajo idénticas antes/después. |

Los tests añadidos para esas regresiones fueron temporales y se eliminaron, por indicación del usuario. Los informes detallados y sus capturas están conservados en el historial del commit efff0c3e. [Registro consolidado](./cambios.md).

## Límites conocidos

- La ficha y el buscador del dataset público no tienen una implementación completa recuperada. Su listado y exportaciones sí funcionan.
- La maqueta de supermercado es ilustrativa; no se ha contrastado contra un establecimiento físico.
- Los datos y las cifras demo no representan ventas reales ni afluencia medida en pasillos. [Fórmulas estadísticas](./estadisticas.txt).
- Compatibilidad y rendimiento no se certifican para todos los dispositivos o navegadores.

[Resultado estructurado de la organización](./verificacion.json) · [Guía de arranque](../README_LOCAL.md) · [Capturas reales](./diseno/README.md).

## Núcleo 55 — permisos de la API (12/12/2026)

Sobre una MariaDB temporal y separada, con los datos de demostración. No se ha usado la base de trabajo.

| Comprobación | Resultado |
| --- | --- |
| npm test en backend | 11/11: rutas de administración ausentes en la pública, roles, registro, lista propia, eventos, validación, fotos y panel |
| Compilación de producción de web y app | Correctas |
| Recorrido en navegador | 13/13: registro, búsqueda, alta en la lista, acceso del personal y pantallas del panel, sin errores JavaScript ni tokens en direcciones |
| Lint de la app | 3 avisos en líneas no modificadas en este núcleo |

## Núcleo 56 — Postgres en Neon (14/12/2026)

| Comprobación | Resultado |
| --- | --- |
| npm run check:api, en una base temporal de la rama dev | 15/15: permisos, búsqueda, paginación, estadísticas contrastadas con los eventos guardados y cuentas |
| Semilla aplicada dos veces | Mismos recuentos: 6 usuarios, 164 productos, 41 ubicaciones y 336 eventos |
| Compilación de web y app | Correctas |
| Recorrido en navegador contra Neon | 13/13, sin errores JavaScript |
| Limpieza | Base temporal borrada; retirados el usuario y los eventos del recorrido |

## Núcleo 57 — adaptación a Vercel (14/12/2026)

Con un servidor temporal que aplica las reglas de vercel.json y la función api/index.js, contra la rama dev de Neon. No es una prueba en Vercel.

| Comprobación | Resultado |
| --- | --- |
| Instalación y compilación en una copia limpia, con los comandos de vercel.json | Correctas; 165 archivos de fotos copiados |
| Archivos que incluye la función (@vercel/nft) | 4,7 MB; ningún archivo de routes/admin ni .env |
| Rutas | 12/12: pantallas, 404 de administración, 401 sin sesión, foto inexistente y archivos privados |
| Recorrido en Chrome a 390 px | 6/6: registro, mapa 3D, búsqueda, lista, ficha con gráfico y recarga de /home. Sin errores de consola, avisos de la política ni peticiones externas |
| npm run check:api | 15/15 |
| Lint de la app | Los 3 avisos previos, en líneas no modificadas |
| Limpieza | Retirados los dos usuarios de prueba y sus datos |

## Núcleo 58 — configuración y documentación (14/12/2026)

| Comprobación | Resultado |
| --- | --- |
| npm run check:api, sin leer backend/.env | 15/15 |
| Arranque de la API completa con backend/.env.local | /api/dataset/productos responde 200 |
| Enlaces entre documentos | Todos apuntan a archivos existentes |

## Cierre de la fase 2 del despliegue (14/12/2026)

| Comprobación | Resultado |
| --- | --- |
| Compilación de la web y de la app para Vercel | Correctas |
| npm run check:api y tests de la app | 15/15 y 35/35 |
| Recorrido en Chrome de la app y el panel | 13/13, sin errores JavaScript |
| Simulación de las reglas de Vercel | 18/18, sin peticiones externas |
| Lint de la app | Los 3 avisos previos |
| Claves de .env.local en los commits de la fase | Ninguna |
| Limpieza de dev | Recuentos iniciales: 6 usuarios, 164 productos, 164 líneas de lista y 336 eventos |

## Núcleo 59 — límites de uso (14/12/2026)

| Comprobación | Resultado |
| --- | --- |
| npm run check:api | 16/16. Nueva: 25 accesos simultáneos (20 atendidos, 5 rechazados), IP falsificada, caducidad, registro, escrituras por cuenta y claves sin datos legibles |
| Avisos en Chrome a 390 px, con las escrituras interceptadas | Se ven en acceso, registro y lista |
| Compilación, tests y lint de la app | Correcta; 35/35; los 3 avisos previos |

## Núcleo 60 — usuario limitado de producción (14/12/2026)

| Comprobación | Resultado |
| --- | --- |
| npm run check:api | 16/16 y 2/2 con el usuario limitado: recorrido completo de la API pública y 12 consultas rechazadas por Postgres |
| Generador del catálogo tras separar los archivos | Salida idéntica |
| Rama main de Neon, tras npm run db:produccion | 164 productos, 0 cuentas; m4rket_app sin privilegios de administración |
| API pública con la configuración de producción, desde local | Busca productos; la cuenta demo no entra (400) y la administración no existe (404) |

## Núcleo 61 — revisión de la web publicada (14/12/2026)

| Comprobación en https://m4rket.vercel.app | Resultado |
| --- | --- |
| Sesiones, permisos, listas ajenas, SQL, entradas malformadas y límites de acceso | 52 comprobaciones correctas. La búsqueda «%» devuelve el único producto que contiene ese signo |
| Scripts en línea, onerror, script y envío a otro dominio, e iframe, en Chrome | Los cinco bloqueados |
| Rutas del panel y archivos privados | 404; subir fotos, 405 |
| Pantalla de inicio en Chrome a 390 px | Sin errores ni peticiones a otros dominios |
| Registro, búsqueda, lista y mapa 3D | Probados a mano |
| Limpieza de producción | Las 2 cuentas de prueba, borradas; 164 productos |

## Núcleo 62 — cuenta demo (15/12/2026)

| Comprobación | Resultado |
| --- | --- |
| npm run check:api | 17/17 y 3/3 con el usuario limitado. Nuevas: cuentas independientes, lista de ejemplo completa, sin acceso por /login, renovación limitada, borrado de caducadas con su lista y actividad, límite propio, y la app no puede cambiar la caducidad de otras cuentas |
| Recorrido en Chrome con la API real y una base temporal | 12/12: botón visible sin deslizar a 320×568, 360×640, 390×844 y 430×932; entrada con 13 productos; /demo reutiliza la cuenta; otra visita recibe otra completa; aviso al agotar el límite; sin errores JavaScript |
| Compilación para Vercel, tests y lint de la app | Correcta; 35/35; sin avisos nuevos |
| Base temporal | Borrada al terminar. Neon dev y producción sin cambios |

## Núcleo 63 — ajustes e iconos (15/12/2026)

| Comprobación | Resultado |
| --- | --- |
| Menú en Chrome a 390×844, táctil | 6/6: se abre; una opción no lo cierra; lo cierran la X, el mapa, la lista y Escape |
| Ficha con 41 productos | Empieza arriba (antes heredaba 4643 px) y al cerrarla la lista vuelve a 4643 px. Sin errores JavaScript |
| Registro sin deslizar | 7/7 tamaños, de 320×568 a 430×932 |
| npm run check:api | 18/18 y 3/3; nueva prueba de páginas no válidas |
| Iconos | 164 regenerados y revisados en hojas de contacto; el mapa carga 26 texturas sin fallos ni errores. Muestra de 8 aprobada por Martín antes de generar el resto |
| Compilación, tests y lint de la app | Correcta; 35/35; los 3 avisos previos |

## Núcleo 64 — acceso, panel y pilas (15/12/2026)

| Comprobación | Resultado |
| --- | --- |
| Acceso entero sin deslizar, incluido «Regístrate aquí» | 13/13 tamaños: 9 móviles de 320×568 a 430×932 y 4 de escritorio de 1366×657 a 1920×937. El registro, 7/7 |
| Altura del panel al cerrar la ficha | Vuelve a la media (439 px) y a la alta (134 px); sin errores JavaScript |
| Pila Manzana + Plátano | Al marcar la manzana, el plátano pasa delante y la manzana queda detrás en verde |
| Tests y lint de la app | 35/35; los 3 avisos previos |
