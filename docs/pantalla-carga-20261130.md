# App: pantalla de carga minimalista con estantería

30/11/2026 · Rama `local` · **Revisada por el usuario; commit y push autorizados.**

El usuario aprobó el [boceto de estantería](./bocetos-redisenio/09-app-carga-estanteria.png) y pidió: «créamelo en código así lo arranco y lo pruebo». Esta ampliación aplica ese aspecto a la espera del motor de la app Ionic. La identidad marfil/pino y el logo proceden de las referencias existentes.

## Qué cambia y por qué

La pantalla cubre el viewport mientras se prepara el supermercado. El grupo central reúne el logo existente `assets/images/logoM4RKET.webp`, la marca M4RKET, una estantería SVG de dos baldas y seis rectángulos, y «Cargando supermercado…». El fondo es marfil `#f7f6f0`, el pino `#214b42` y el texto secundario `#64716a`; respeta las áreas seguras del dispositivo.

Los productos aparecen por tres columnas en un ciclo CSS de 2,4 s mediante opacidad y un desplazamiento vertical de 2 px. La animación indica actividad: no representa un porcentaje ni progreso medido. No hay duración mínima ni demora añadida. Con `prefers-reduced-motion: reduce`, se elimina la traslación y queda una atenuación de opacidad de 3 s. No se añaden bibliotecas.

La pantalla se retira cuando termina correctamente la construcción de la escena vigente. El canvas permanece montado para que WebGL pueda inicializarse detrás de ella. Mientras `escenaLista` sea falso, los controles de Home y el panel inferior llevan `inert` y `aria-hidden`; el contenedor se eleva durante carga/error para que el panel no quede por encima.

Si falla el arranque, cesa la animación y aparece la causa conservada por el motor, junto a «Recarga la página para volver a intentarlo». El texto de espera usa `role="status"`, el error `role="alert"` y el SVG decorativo queda oculto a tecnologías de asistencia. El canvas comunica `aria-busy` y queda oculto a ellas hasta que la escena está lista.

## Código para revisar antes del commit

Todas las rutas siguientes pertenecen a `frontend/user-view/VersionMovil/src/app/`:

| Archivo | Cambio y motivo |
| --- | --- |
| [features/supermercado/components/motor/motor.component.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.ts) | Añade `cargando = true`, lo activa al iniciar y lo desactiva al terminar la versión vigente, liberar la escena o fallar. Hace pública `escenaLista` para coordinar Home. El control de versión evita que una carga antigua o cancelada retire el estado de otra escena. |
| [features/supermercado/components/motor/motor.component.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.html) | Añade marca, SVG, espera y error condicionales; conserva el canvas y vincula sus atributos accesibles al estado. |
| [features/supermercado/components/motor/motor.component.scss](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.scss) | Define pantalla fija, colores, composición, áreas seguras, las tres secuencias de productos y la variante de movimiento reducido. |
| [features/supermercado/pages/home/home.page.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.html) | Vincula la clase de carga/error y bloquea controles/panel con `inert` y `aria-hidden` hasta que la escena esté lista. |
| [features/supermercado/pages/home/home.page.scss](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.scss) | Eleva `.contenedor--estado` a `z-index: 20` durante carga/error para cubrir el panel inferior. |
| [features/supermercado/engine/scene/MotorEstructuras.spec.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/scene/MotorEstructuras.spec.ts) | Amplía las aserciones del estado de carga en éxito, fallo, liberación y cancelación, dentro de las pruebas de ciclo de vida existentes. |

La ampliación es local a esta pantalla. Conserva los modelos, la distribución y las operaciones del supermercado, así como la configuración y los datos. La edición previa del usuario en README_LOCAL.md permanece intacta. Las [notas del boceto](./bocetos-redisenio/09-app-carga.md) se conservan como registro de la propuesta previa; el estado de implementación es el de este documento.

## Cómo arrancarla y probarla

1. Iniciar MySQL en XAMPP.
2. Desde la raíz de m4rket, ejecutar `npm start`.
3. Abrir `http://127.0.0.1:4201/home`, entrando con la sesión habitual si la app lo requiere.
4. Recargar Home: debe verse la marca, la estantería y «Cargando supermercado…» durante la preparación. Al terminar, debe aparecer el supermercado y habilitarse el panel inferior.
5. Si la carga local termina muy rápido, abrir DevTools, limitar temporalmente la velocidad de red y recargar. La aplicación no añade espera para hacer visible la animación.
6. Para revisar el error, bloquear temporalmente una petición de modelo o shader en DevTools y recargar: debe mostrarse el motivo, detenerse la estantería y mantenerse cubiertos/inactivos los controles. Retirar después el bloqueo y recargar.
7. Activar la emulación de `prefers-reduced-motion: reduce` en DevTools y recargar: los productos solo deben cambiar de opacidad. Retirar la limitación de red y la emulación al terminar.

Para observar el encaje, se pueden usar las vistas 390 × 844, 320 × 640 y 1280 × 800. La comprobación real con la API y la base de trabajo queda para el usuario.

## Comprobaciones realizadas y límites

- **19 pruebas dirigidas de MotorEstructuras correctas** y **lint dirigido correcto**. No equivalen a una ejecución de todas las pruebas funcionales del proyecto.
- **Compilación móvil final de producción correcta**, repetida después del ajuste final de la capa de Home. Registro privado: `.local/pantalla-carga-20261130/build-mobile-final.log`.
- Pruebas de navegador con **API simulada, sin usar la API real ni MariaDB**, en las tres dimensiones indicadas. Se comprobó el estado de pantalla y su interacción con el panel; no se vuelve a validar aquí el recorrido completo de compra.

| Comprobación | Resultado |
| --- | --- |
| Carga retenida | Cubre todo el viewport, logo correcto y tres animaciones de productos; controles y panel inactivos. |
| Carga completada | Se retira la pantalla y se habilita el panel inferior. |
| Recurso de arranque con HTTP 404 | Muestra la causa y la ayuda para recargar; cesa la animación. |
| Movimiento reducido | Solo opacidad, sin traslación. |
| Errores sin gestionar en el navegador | Cero en las pruebas realizadas. |

Una revisión independiente del diff y las capturas no encontró hallazgos materiales. Registró contraste 4,72:1 para texto secundario y 9,02:1 para pino sobre marfil. La comprobación no incluye un teléfono físico ni un lector de pantalla real.

Las capturas y los registros se guardan como evidencia privada en `.local/pantalla-carga-20261130`: `carga-390.png`, `carga-320.png`, `carga-1280.png`, `error-390.png` y los logs. No se presentan como pruebas contra los datos reales.

Las pruebas funcionales globales y la prueba física siguen aplazadas por indicación del usuario. El usuario confirma «motor check» y autoriza guardar y publicar este bloque con el mensaje `feat(mobile): mostrar carga real del supermercado`.
