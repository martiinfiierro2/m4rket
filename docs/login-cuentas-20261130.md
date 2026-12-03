# Login de cuentas registradas — 30/11/2026

Estado: revisado por el usuario; commit y push autorizados en `local` con el mensaje `fix(mobile): corregir estados y sesion del login`.

## Diagnóstico y alcance

El recorrido es formulario Ionic → `POST /api/login` → consulta de usuario y comparación bcrypt → token → acceso a `/home`.

La API original ya consulta cualquier correo registrado y comprueba su contraseña. No contenía una lista de correos demo ni una contraseña universal. En la base de trabajo se confirmó la existencia de la cuenta indicada por el usuario y un hash bcrypt con formato válido. Eso no permite conocer su contraseña ni demuestra que coincida con la introducida. La contraseña privada original no se ha identificado; después de obtener autorización expresa se ha recuperado el acceso mediante el restablecimiento local descrito más abajo.

Los defectos confirmados estaban en el formulario: ocultaba el mensaje de error de la API, liberaba el botón antes de recibir respuesta, inicializaba el checkbox con una función de validación y podía conservar en sessionStorage el token de otra sesión. Los servicios priorizan ese almacén frente a localStorage.

Se ha corregido el login existente con la autorización del usuario. Se mantienen la validación de contraseñas de la API, el registro, los roles y el panel de empleados. Esa corrección conservó las contraseñas. El restablecimiento posterior de una única cuenta local se realizó tras una autorización adicional expresa.

## Código cambiado y motivo

| Archivo | Cambio y motivo |
| --- | --- |
| [login.component.ts](../frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.ts) | Recorta solo los espacios de los extremos del correo antes de validarlo, conserva la contraseña exacta y envía únicamente email/pwd. El checkbox tiene un valor booleano real. |
| Mismo componente | Bloquea un segundo envío y utiliza finalize para liberar la espera tanto al completar como al fallar la petición. Elimina el log que imprimía el formulario con la contraseña. |
| Mismo componente | Tras autenticar, retira únicamente tokenUsuario/idUsuario de la sesión anterior y guarda token e identidad devueltos por la API. Conserva el comportamiento previo de «Recuérdame»: controla el recuerdo del correo; el token se sigue guardando en localStorage. |
| Mismo componente | Muestra credenciales incorrectas, fallo de conexión o el mensaje legible de la API. El mensaje técnico errorLogin y las respuestas sin msg tienen un texto de respaldo. Limpia el aviso al reintentar. |
| [login.component.html](../frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.html) | Renderiza el aviso con role=alert, anuncia la espera con aria-busy, corrige la etiqueta del correo y añade autocomplete de usuario/contraseña. El checkbox queda controlado por el formulario. Se mantiene el aspecto existente. |
| `login.component.spec.ts` (temporal, eliminado) | Se ejecutaron 12 pruebas de regresión de validación, contraseña exacta, envío único, espera, errores, reintento, sesión, recuerdo y los tres roles ya admitidos en móvil. Tras superarlas, se retiró el archivo por indicación del usuario. |

El código completo del componente y su plantilla está en los archivos enlazados. El diff de este bloque se conserva en `.local/login-20261130/cambios-codigo.patch`; los archivos de prueba de este bloque fueron temporales y se han eliminado tras las comprobaciones, por indicación del usuario. Se conservan los resultados documentados.

## Comprobaciones realizadas

- 12/12 pruebas unitarias dirigidas del login en Chrome Headless 158, ejecutadas antes de eliminar el spec.
- Lint de componente, plantilla y pruebas: sin errores.
- Compilación móvil de producción correcta; hash `834632d782cf7a01`.
- 11 comprobaciones de navegador a 390 × 844 contra API real en 3031 y una base temporal independiente. No se simularon respuestas correctas de registro/login.
- Cuatro cuentas nuevas con contraseñas propias, distintas de la demo: dos usuarios, un admin y un superAdmin. Probados alta, login posterior y coherencia entre identidad y token.
- Contraseña incorrecta y correo inexistente devuelven 400 con aviso visible; reintento correcto permitido.
- Una contraseña que contiene espacios en sus extremos funciona solo escrita exactamente; su versión recortada se rechaza. El recorte del correo no modifica la clave.
- Cambiar de cuenta con un token anterior en sessionStorage mantiene la identidad de la nueva cuenta. Desmarcar «Recuérdame» no impide el acceso.
- Petición retenida: botón deshabilitado y un único POST aunque se vuelva a enviar el formulario.
- Fallo de red simulado: aviso visible, botón liberado y reintento real correcto. Sin excepciones de navegador no controladas.

En la fase de pruebas del formulario, anterior al restablecimiento autorizado, se cerraron el navegador y los servicios de prueba; la base temporal se eliminó. Comparados recuentos y hashes de todas las filas de las diez tablas de trabajo antes/después: idénticos (7 usuarios, 16 productos, 41 ubicaciones, 3 tipos, 3 promociones, 16 asociaciones de ubicación, 5 de promoción, 6 líneas de lista, 343 contadores y 10 intervalos). No se reimportó la base de trabajo. README_LOCAL.md conserva su modificación previa. Evidencia pública: [login-cuentas-20261130.json](./login-cuentas-20261130.json); capturas y logs privados en `.local/login-20261130/`. Eliminados el spec nuevo y los scripts/configuraciones temporales que se crearon para comprobar este bloque; se conservan las evidencias de ejecución.

## Restablecimiento autorizado de una cuenta local

El usuario confirmó que su cuenta seguía recibiendo «Correo o contraseña incorrectos» y autorizó expresamente restablecer su contraseña en MariaDB local. La API encontraba esa cuenta; las seis cuentas demo autenticaban y renovaban el token correctamente a través del puerto 4201.

- Actualizado únicamente el campo `usuarios.pwd` de la cuenta afectada mediante consulta parametrizada, comprobación de identidad y del hash anterior y una transacción. Se utiliza bcrypt con el mismo coste 10 que el registro existente.
- Comprobado que se modifica una sola cuenta. El resto de sus campos, las demás cuentas y su lista de compra se compararon antes/después y permanecen idénticos; continúan existiendo 7 usuarios.
- Verificados con la nueva clave acordada: `POST /api/login` a través de 4201, `GET /api/token` y consulta autenticada de su perfil: HTTP 200, con la identidad y el rol correctos.
- El procedimiento se ejecutó en memoria. No se crearon archivos de prueba, se conservan los servicios del usuario en ejecución y no se han modificado archivos de la aplicación, scripts SQL ni las claves de las demás cuentas.
- La contraseña, el hash y los tokens no se incorporan a esta documentación. Este restablecimiento recupera el acceso local; no permite reconstruir la contraseña privada original ni demuestra que el registro la hubiera guardado incorrectamente.

## Cómo probarlo

1. Inicia MySQL en XAMPP y ejecuta `npm start` desde la raíz de m4rket.
2. Abre `http://localhost:4201/login` y recarga la página para recibir el código actualizado.
3. Accede con el correo y la contraseña exacta de cualquier cuenta registrada en esa base. También puedes comprobar registro → cerrar sesión → login con una cuenta nueva.
4. Una clave equivocada mostrará «Correo o contraseña incorrectos.». Para la cuenta recuperada utiliza la nueva clave acordada en el chat; las demás cuentas conservan sus contraseñas.

Las comprobaciones anteriores se limitan al login. La revisión conjunta del resto de funcionalidades y la prueba física siguen pendientes por decisión del usuario. El usuario confirma «login check» y autoriza commit/push.
