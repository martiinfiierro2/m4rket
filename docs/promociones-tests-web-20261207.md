# Buscador de promociones y dos tests de la web

Núcleo 50 · 07/12/2026 · rama local · **sin commit ni push**.

Se corrigen WEB-01, TEST-01 y TEST-02 del [testing general](./TESTING_20261205.md). Por indicación del usuario, el cierre se centra en ejecución local y material de portfolio; las pruebas en teléfono físico quedan fuera de ese alcance.

## Diagnóstico y resultado

El input de promociones no tenía binding ni evento. La API devolvía páginas de diez registros sin aceptar un filtro, y las cargas simultáneas de promociones/tipos sobrescribían el total compartido. Filtrar solo las diez filas cargadas habría dejado resultados fuera de la búsqueda.

- El campo busca por **nombre** en todo el listado de la vista activa: Promociones o Tipos de promoción. Adapta su etiqueta al modo y conserva el término al cambiar entre ambos.
- Cambiar la búsqueda o el modo vuelve a la primera página. Cada consulta trae sus filas y su total filtrado; el paginador mantiene el término. Si se elimina la última fila de una página, vuelve a la última página existente.
- La API acepta un q opcional, recorta espacios y limita el término a 100 caracteres. El WHERE es el mismo en el listado y el recuento; se aplica antes de paginar. Se ordena por ID para que las páginas sean estables. Los caracteres %, _ y barra inversa se buscan literalmente. Las consultas existentes sin q y la consulta por ID se conservan.
- Se cancela la carga anterior al escribir o cambiar de vista y al destruir el componente. Hay estados de carga, vacío y error con reintento; se oculta la paginación cuando no hay coincidencias. Se conservan el diseño, los formularios y las acciones existentes.

## Archivos y código

| Archivo | Cambio y motivo |
| --- | --- |
| backend/controllers/promociones.js | Aplica el filtro por nombre al SELECT y al COUNT, manteniendo diez filas por página |
| backend/controllers/tipoPromo.js | Mismo filtro y paginación coherente en Tipos de promoción |
| frontend/admin-view/frontEnd/src/app/services/promociones.service.ts | Envía desde y q mediante HttpParams; los argumentos nuevos son opcionales para conservar llamadas existentes |
| frontend/admin-view/frontEnd/src/app/pages/promociones/promociones.component.ts | Conecta búsqueda y modo con la carga adecuada, cancela respuestas antiguas y actualiza total/página/estados |
| frontend/admin-view/frontEnd/src/app/pages/promociones/promociones.component.html | Conecta ngModel y su evento, etiqueta la búsqueda y muestra vacío/error/reintento con los estilos actuales |
| frontend/admin-view/frontEnd/src/app/app.component.spec.ts | Verifica el RouterOutlet real, en lugar del Hello inicial de Angular; proporciona el router de pruebas |
| frontend/admin-view/frontEnd/src/app/pages/datos/datos.component.spec.ts | Añade HttpClientTestingModule y el router al TestBed; verifica que no queden peticiones HTTP sin resolver |

El campo queda conectado a un único término de búsqueda:

```html
[(ngModel)="busqueda" (ngModelChange)="buscar()"
```

La búsqueda reinicia el desplazamiento y consulta la vista activa:

```ts
buscar(): void {
  this.posicionactual = 0;
  if (this.opcionMostrar === 'promo') this.getPromociones();
  else this.getTiposPromocion();
}
```

El test raíz comprueba el contenedor que sí existe:

```ts
expect(fixture.debugElement.query(By.directive(RouterOutlet))).not.toBeNull();
```

El test Datos dispone de HTTP controlado y comprueba su limpieza:

```ts
imports: [DatosComponent, HttpClientTestingModule],
providers: [provideRouter([])]

afterEach(() => TestBed.inject(HttpTestingController).verify());
```

[Diff completo](./promociones-tests-web-20261207.patch). Los dos specs ya existían y se conservan corregidos por petición expresa. No se añaden archivos permanentes de tests, dependencias, cambios de esquema o cambios en Ionic/motor.

## Verificación

- Build web de producción correcto; conserva los avisos previos de tamaños/CSS/CommonJS. Sintaxis Node de los dos controladores correcta.
- Tests existentes web: **4/4 correctos**, frente a 2/4 en la auditoría. Pruebas de regresión adicionales: **9/9**; ejecución conjunta 13/13. Cubren filtro/página, modo activo, respuestas fuera de orden, cancelación, eliminación de última fila, error/reintento y parámetros literales. El spec temporal se elimina tras la ejecución.
- Controladores con Sequelize y MariaDB real: **49 comprobaciones correctas**. Base separada con 26 promociones y 26 tipos; tres páginas, nombre parcial, mayúsculas/acentos, espacios, comodines literales, texto SQL literal, vacío y detalle por ID.
- Navegador con esa API/base de pruebas: **21 comprobaciones correctas** en Chrome local, ventanas de 1440×900 y 1024×768. Búsqueda desde la segunda página, coincidencia situada en otra página, limpiar, cambiar de modo, estados y recuperación de un 503 inyectado. Sin errores JavaScript durante ese recorrido.
- Recargado el arranque habitual y retiradas las interceptaciones: **6 comprobaciones adicionales** sobre tu API 3030 y tus datos reales. Búsquedas vacías y restauración en los dos modos.
- Base temporal retirada. Comparados recuentos y hashes de contenido de las diez tablas de trabajo: idénticos antes/después. Scripts y spec temporales retirados; se conservan informes y capturas. MariaDB, API, web e Ionic quedan arrancados.
- Detector de diseño sobre los dos archivos de la vista: una ejecución, sin hallazgos. No se realizan pruebas en teléfono físico, conforme al alcance solicitado.

[Evidencia estructurada](./promociones-tests-web-20261207.json).

## Probarlo

Abrir el panel local de 4200, entrar y acceder a Promociones. Buscar parte de un nombre, borrar el texto para recuperar el listado y cambiar a Tipos de promoción para comprobar el mismo campo. No es necesario importar datos ni cambiar MariaDB.

Las capturas siguientes usan únicamente los datos temporales de prueba, que no se han añadido a tu catálogo:

![Filtro en promociones](./promociones-tests-web-20261207/01-buscador-promociones.png)

![Filtro en tipos](./promociones-tests-web-20261207/02-buscador-tipos.png)
