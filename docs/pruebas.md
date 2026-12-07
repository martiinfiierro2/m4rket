# Pruebas y estado de la entrega local

Verificación final de organización · 07/12/2026 · rama local.

## Estado actual — núcleo 52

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
- La API conserva el comportamiento de permisos original acordado para esta demostración local.
- Compatibilidad y rendimiento no se certifican para todos los dispositivos o navegadores.

[Resultado estructurado de la organización](./verificacion.json) · [Guía de arranque](../README_LOCAL.md) · [Capturas reales](./diseno/README.md).
