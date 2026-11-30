# Motor: correcciones de estructuras existentes

30/11/2026 · Rama `local` · **Correcciones revisadas y publicadas por autorización del usuario**.

El usuario autorizó corregir los cinco puntos del diagnóstico y registrar los cambios en el README. Pide revisar el código y sus motivos antes de autorizar el commit. Esta instrucción sustituye la publicación automática por bloque.

## Diagnóstico y correcciones

| Problema anterior | Corrección aplicada | Archivos |
| --- | --- | --- |
| WebGL, modelo o shader fallidos permitían continuar el arranque | Rechazo explícito, propagación y liberación de la escena incompleta; mensaje con la causa | TMotorTAG, TGestorRecursos, TRecursoMalla, TRecrusoShader, MotorComponent |
| El recorrido terminaba antes de sus dibujos | Cadena de promesas esperada desde TNodo hasta Malla; eliminado el intervalo de espera indefinida de EModelo | TNodo, EModelo, TRecursoMalla |
| Cada fotograma recreaba cuatro buffers por malla | Preparación inicial y reutilización en dibujo normal y selección | Malla |
| Salir no retiraba todos los recursos y volver podía mantener trabajo anterior | Limpieza de mallas, texturas, programas y handlers; control de inicialización única y cancelación de cargas tardías | MotorComponent, TMotorTAG, TGestorRecursos, TRecursoMalla, HomePage |
| La selección mezclaba coordenadas visuales y píxeles, y se activaba al comenzar un gesto | Conversión al tamaño real del buffer, pase de selección y lectura consecutivos; selección al finalizar un toque breve sin arrastre ni pellizco | MotorComponent, plantilla del canvas |

El gestor comparte las cargas de fotos y shaders por nombre, tipo y origen, incluyendo las que siguen pendientes. Las mallas conservan instancias independientes. Los fallos se propagan y no quedan registrados como cargas correctas. Una foto compartida permanece en caché hasta cerrar la escena, aunque se retire uno de sus pines.

Los modelos se incorporan a la escena después de cargar su geometría. Su descriptor de textura mantiene el nombre; la preparación de la imagen se concentra en Malla, que conserva la textura temporal y el reintento del bloque anterior. Así una foto fallida no impide mostrar el supermercado.

Home inicia y libera el motor mediante los eventos de entrada/salida de Ionic, además del cierre del componente. Esto atiende también a las pantallas conservadas por el router. Referencia: [ciclo de vida de Ionic](https://ionicframework.com/docs/angular/lifecycle).

La selección calcula `x` e `y` con `drawingBufferWidth/Height`, el rectángulo visible y la inversión del eje vertical. El pase de colores, `readPixels` y restauración del dibujo ocurren consecutivamente, sin depender de otro callback RAF. Referencia: [readPixels](https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/readPixels).

## Comprobaciones

- **35 pruebas Ionic correctas**, 20 nuevas respecto al bloque anterior. Cubren espera, rechazo, caché, aislamiento de mallas, cierre durante carga, compilación/enlace de shaders, inicialización concurrente, cancelación y reutilización de buffers.
- ESLint del motor y Home: **0 errores y 0 avisos**. Build móvil correcto: hash `83b6a608e75d074e`; conserva los 20 avisos CSS anteriores de Ionic.
- Chrome 158 en Windows, vista 390 × 844; API y base MariaDB demo independientes.

| Prueba de navegador | Resultado |
| --- | --- |
| Carga completa | 41 ubicaciones, 4 pines, 55 mallas/bucles, 220 buffers, 5 handlers |
| Diez fotogramas y diez recorridos adicionales | Los mismos 220 buffers y envíos de geometría; no vuelve a descargar fotos |
| Salir de Home | 220 buffers eliminados, cero bucles y handlers antiguos; mallas liberadas |
| Volver a Home | Instancia nueva, 41 ubicaciones, 4 pines, 55 bucles y 5 handlers |
| Salir con suelo.obj retenido y liberarlo después de volver | La carga antigua no afecta a la nueva escena; 220 buffers, sin error sin gestionar |
| Shader 404, modelo 404 y WebGL ausente | Arranque detenido con causa visible; cero nodos, buffers y handlers; reintentos recuperan 41 ubicaciones |
| Toque con canvas de 425 píxeles CSS y buffer 425 | Abre el producto 60 esperado |
| Toque con canvas escalado a 340 píxeles CSS y buffer 425 | Abre el mismo producto 60 esperado |
| Arrastrar y hacer pellizco | Cambian desplazamiento/zoom y no abren fichas accidentalmente |
| Foto HTTP 503 o bytes dañados | Una textura temporal; recuperada al recorrer de nuevo; conserva 55 bucles |
| Añadir Magdalenas desde favoritos | Nuevo pin 15: 5 pines, 56 bucles y solo 4 buffers nuevos |
| Quitar compras y vaciar lista desde la interfaz | Libera los pines; al vaciar conserva 41 ubicaciones y 51 mallas/bucles del supermercado |

Los reintentos de arranque y fotos se han ejecutado con los métodos existentes desde la instrumentación de pruebas; no se ha añadido un botón ni un flujo nuevo.

## Conservación y límites

Comparados los literales del componente con su respaldo: se conservan 119 expresiones de transformación, 52 referencias OBJ y los nombres de las texturas. Los archivos de modelos y shaders, la distribución, la cámara y la iluminación no se han cambiado. El canvas conserva 425 × 700; se han sustituido los atributos inválidos `425em/700em` por números.

Se conserva un bucle por malla. No se afirma rendimiento fluido en un teléfono físico a partir de estas comprobaciones de escritorio. El bloqueo de buffers repetidos y la liberación se verificaron con contadores y pruebas, aplicando la skill local `animation-performance`; navegación y gestos se verificaron con `playwright-cli`. Referencia de gestión de recursos: [WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices).

No se han añadido estadísticas, funciones de compra ni cambios al panel inferior. El aviso de error del motor solo informa de por qué no puede mostrar la escena.

Comprobadas las huellas y recuentos de las diez tablas de trabajo antes/después: mismos datos. Eliminado solo el esquema de pruebas; detenidos navegador, API, Ionic y MariaDB iniciados para verificar. Conservados la configuración privada y el cambio previo del usuario en README_LOCAL.md.

## Revisión y publicación

El usuario ha revisado las correcciones y autorizado expresamente el commit. Este bloque se registra en `local` con el mensaje `fix(motor): corregir estructuras de carga y ciclo de vida`. El commit `78afcc6c` se publicó en `origin/local` el 30/11/2026, tras la autorización expresa del usuario.

El detalle de resultados está en [la evidencia JSON](./motor-estructuras-20261130.json). El código modificado está en `frontend/user-view/VersionMovil/src/app/components/motor` y en los hooks de `home/home.page.ts`. Las pruebas nuevas están en `MotorEstructuras.spec.ts` y en la ampliación de `Malla.spec.ts`.
