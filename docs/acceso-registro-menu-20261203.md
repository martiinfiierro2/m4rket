# Acceso, registro y salida desde el menú — 03/12/2026

Estado: aprobado por el usuario para commit y push en la rama `local`.

## Resultado y motivos

«Cerrar sesión» pasa del lateral del buscador a la última opción del menú hamburguesa. Se separa de las acciones de compra y utiliza texto rojo #963f3b sobre un fondo suave #f6eeea, con contraste comprobado y una altura de 44 px. El buscador aprovecha el ancho liberado.

El botón llama al método logoutAndRedirectToLogin existente del drawer: conserva el guardado del tiempo de uso, la limpieza de localStorage y sessionStorage y la redirección al acceso. No se añade otro método de salida. Se retiran solo la referencia ViewChild y los estilos del botón antiguo; los métodos del drawer permanecen iguales.

Login y registro comparten la paleta marfil, pino y salvia de la pantalla principal. Se reutilizan el logotipo y la fotografía de alimentos originales, con controles de 50 px, etiquetas visibles, foco claro, estados de espera y mensajes de error. Se sustituyen las tarjetas de altura fija y los body anidados por una estructura semántica que permite desplazar el formulario en pantallas bajas.

El registro conserva todos sus campos, opciones, validaciones y rol. Nombre y apellido van en dos columnas a partir de 360 px; por debajo se apilan. «Crear cuenta» nombra el envío existente; los textos de espera usan los flags ya presentes. El selector de género se asocia explícitamente con su etiqueta visible. La apariencia sigue siendo clara aunque el sistema prefiera oscuro.

## Archivos

| Archivo | Cambio |
| --- | --- |
| [home.page.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.html) | Añade la salida al final del menú, reutiliza el drawer existente y conserva las dos acciones de compra. |
| [home.page.scss](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.scss) | Separación y rojo discreto de la última acción. |
| [drawer.component.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html) | Retira el botón junto al buscador. |
| [drawer.component.scss](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss) | Retira solo los estilos del botón antiguo. Conserva exactamente la superficie aprobada del drawer. |
| [drawer.component.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts) | Retira la referencia ViewChild del botón que ya no existe; todos sus métodos se conservan. |
| [login.component.html](../frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.html) y [SCSS](../frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.scss) | Presentación y etiquetas del acceso, manteniendo el formulario reactivo existente. |
| [sign-up.component.html](../frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.html) y [SCSS](../frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.scss) | Mismo acabado en el registro, con adaptación a pantallas estrechas. |
| [_auth-form.scss](../frontend/user-view/VersionMovil/src/app/features/auth/styles/_auth-form.scss) | Parcial común, importado por ambos componentes. Mantiene sus estilos juntos en features/auth/styles y evita duplicarlos o añadir reglas globales. |

Los TypeScript de login, registro y home, los servicios y la API no cambian. Tampoco cambian rutas públicas, base de datos, cámara, motor, orientación o recursos originales.

## Validación

Compilación móvil de producción y lint correctos. Las 55 comprobaciones sobre la compilación real en Chrome cubren acceso, registro y salida completos con API simulada: validación vacía, errores del servidor, espera y bloqueo de envío, sesión correcta, opción de recordar, campos y rol enviados, navegación entre formularios y limpieza de ambas sesiones.

Revisadas 320 × 640, 390 × 844, 430 × 932, 1280 × 900 y 390 × 430: sin desbordamientos, con controles y enlaces alcanzables mediante scroll. Se comprueban contraste, etiquetas, foco y apariencia clara con preferencia oscura. Se conservan las acciones de compra y los favoritos, y se verifica explícitamente el fondo, el borde redondeado y la estructura flex del drawer. Capturas finales inspeccionadas después de las transiciones existentes.

La revisión visual detectó que una primera limpieza de CSS había retirado accidentalmente el fondo del drawer. Se restauró desde el respaldo y se limitó la retirada a los estilos del botón. La compilación y las 55 comprobaciones finales corresponden al estado corregido.

El detector estático conserva los cuatro avisos anteriores del drawer: tres no reconocen los bindings [src] y uno no resuelve su SCSS. Se contrastan con los recursos cargados y las capturas reales, sin desactivar reglas. No hay avisos del detector en las pantallas nuevas.

La prueba no crea cuentas reales ni accede a MariaDB. No se instalan dependencias ni se añaden tests permanentes. Los guiones temporales se retiran y la previsualización se cierra al terminar. La comprobación de teclado y gestos en un teléfono físico queda pendiente del usuario.

## Capturas y prueba manual

[Iniciar sesión](./bocetos-redisenio/28-login-actualizado.png) · [Registro](./bocetos-redisenio/29-registro-actualizado.png) · [Salida al final del menú](./bocetos-redisenio/30-menu-salida.png) · [Registro de 320 px, desplazado al final](./bocetos-redisenio/31-registro-320.png) · [Evidencia](./acceso-registro-menu-20261203.json).

Con los servicios locales habituales, abre http://127.0.0.1:4201/login o /registro. Prueba los campos y sus mensajes. Dentro del supermercado abre el menú hamburguesa y pulsa su última opción «Cerrar sesión»: debe regresar al acceso y permitir entrar con otra cuenta.

## Código exacto de este bloque

Este diff compara con el estado pendiente anterior a esta petición; no incluye otra vez los cambios previos de la lista y el buscador.

```diff
diff --git a/frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.html b/frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.html
index 712552e..9b27268 100644
--- a/frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.html
+++ b/frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.html
@@ -1,35 +1,42 @@
-<body>
-    <!--
-    <div class="encabezado">
-        <h1>
-            ¡Hola!
-        </h1>
-        <h2>
-           Bienvenido a
-           M4RKET
-        </h2>
-    </div>-->
-    <div class="tarjeta">
-        <form (ngSubmit)="login()" [formGroup]="loginForm" [attr.aria-busy]="esperando">
-            <h2>Iniciar sesión</h2>
-            <label for="email" class="formulario">
-                <input type="email" name="email" formControlName="email" id="email" autocomplete="username" placeholder="Correo electrónico">
-            </label>
-            <label for="pwd" class="formulario">
-                <input type="password" name="pwd" formControlName="pwd" id="pwd" autocomplete="current-password" placeholder="Contraseña">
-            </label>
-            <label for="recordarme">Recuérdame <input type="checkbox" formControlName="check" name="recordarme" id="recordarme" class="recuerdame"></label>
-
-            <div id="avisos">
-                <p class="text-danger" *ngIf="!campoValido('email')">El usuario es obligatorio y debe ser un email</p>
-                <p class="text-danger" *ngIf="!campoValido('pwd')">El campo contraseña es obligatorio</p>
-                <p class="text-danger" *ngIf="avisoError" role="alert">{{ avisoError }}</p>
-            </div>
-            <button type="submit" [disabled]="esperando" ><i id="iconoCarga" class="fas fa-spinner fa-spin" *ngIf="esperando" ></i> Entrar</button>
-        </form>
-        <div class="registro">
-            <p>¿No tienes una cuenta todavía?</p>
-            <p><a href="/registro">Regístrate aquí</a></p>
-        </div>
+<main class="auth-page">
+  <header class="auth-brand">
+    <img src="assets/images/logoM4RKET.webp" alt="" width="48" height="48" />
+    <span>M4RKET</span>
+  </header>
+  <div class="auth-visual" aria-hidden="true">
+    <img src="assets/images/fondo2.jpg" alt="" width="430" height="148" />
+  </div>
+  <section class="auth-panel" aria-labelledby="login-title">
+    <form (ngSubmit)="login()" [formGroup]="loginForm" [attr.aria-busy]="esperando">
+      <h1 id="login-title">Iniciar sesión</h1>
+      <div class="auth-fields">
+        <label for="email" class="formulario">
+          <span>Correo electrónico</span>
+          <input type="email" name="email" formControlName="email" id="email" autocomplete="username"
+            placeholder="Correo electrónico" [attr.aria-invalid]="!campoValido('email') ? 'true' : null"
+            [attr.aria-describedby]="!campoValido('email') ? 'error-email' : null" />
+        </label>
+        <label for="pwd" class="formulario">
+          <span>Contraseña</span>
+          <input type="password" name="pwd" formControlName="pwd" id="pwd" autocomplete="current-password"
+            placeholder="Contraseña" [attr.aria-invalid]="!campoValido('pwd') ? 'true' : null"
+            [attr.aria-describedby]="!campoValido('pwd') ? 'error-pwd' : null" />
+        </label>
+      </div>
+      <label for="recordarme" class="auth-remember">
+        <input type="checkbox" formControlName="check" name="recordarme" id="recordarme" />
+        <span>Recuérdame</span>
+      </label>
+      <div id="avisos" class="auth-errors">
+        <p id="error-email" *ngIf="!campoValido('email')">El usuario es obligatorio y debe ser un email</p>
+        <p id="error-pwd" *ngIf="!campoValido('pwd')">El campo contraseña es obligatorio</p>
+        <p *ngIf="avisoError" role="alert">{{ avisoError }}</p>
+      </div>
+      <button class="auth-submit" type="submit" [disabled]="esperando">{{ esperando ? 'Entrando…' : 'Entrar' }}</button>
+    </form>
+    <div class="auth-footer">
+      <p>¿No tienes una cuenta todavía?</p>
+      <a href="/registro">Regístrate aquí</a>
     </div>
-</body>
+  </section>
+</main>
diff --git a/frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.scss b/frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.scss
index bf488c6..1f38fe9 100644
--- a/frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.scss
+++ b/frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.scss
@@ -1,133 +1 @@
-body{
-    background-image: url("../../../../../assets/images/fondo2.jpg");
-    //background-position: top;
-    background-repeat: no-repeat;
-    background-size: contain;
-    background-color: #cccccc;
-   // background-position-y: -130%;
-}
-
-//BIENVENIDA
-.encabezado {
-    margin-top: 18%;
-}
-.encabezado h1{
-    font-weight: bold;
-    font-size:50px;
-    margin-left: 25px;
-    margin-bottom: 0px;
-}
-
-.encabezado h2{
-    font-size: 30px;
-    width: 50%;
-    margin-left: 25px;
-    margin-top: 0px;
-}
-
-.tarjeta{
-    box-shadow: rgba(0, 0, 0, 0.12) 0px 4px 16px;
-    width: 100%;
-    border-radius: 30px 30px 0px 0px;
-    height: 70vh;
-    background: #FAFAF9;
-    position:absolute;
-    bottom:0px;
-
-    @media (prefers-color-scheme: dark) {
-        background: #282828; // Cambia el color de fondo en modo oscuro
-      }
-    }
-form{
-    display: flex;
-    flex-direction: column;
-    align-items: center;
-    justify-content: center;
-}
-
-form h2{
-    margin-top: 70px;
-}
-
-    form > label{
-        margin: 0.2em;
-        display: inline-flex;
-        flex-direction: column;
-    }
-
-    form > label[for="recordarme"]{
-        display: inline-flex;
-        flex-direction: row-reverse;
-    }
-
-        form > label[for="recordarme"] > input{
-            margin-right: .7em;
-        }
-        input[type='submit']{
-            margin-top: .5em;
-        }
-
-        form > p{
-            font-size: small;
-        }
-
-    #avisos{
-        font-size: small;
-        color: red;
-    }
-a{
-    color: #51878a;
-    @media (prefers-color-scheme: dark) {
-        color: #96b7af; // Cambia el color de fondo en modo oscuro
-      }
-}
-
-p{
-    margin: 0;
-}
-
-.recuerdame:checked{
-    accent-color: #51877a;
-    @media (prefers-color-scheme: dark) {
-        accent-color: #96b7af;
-      }
-}
-
-button{
-    width: 70%;
-    height: 50px;
-    border-radius: 15px;
-    background-color: #51877a;
-    font-size: 25px;
-    color: white;
-    font-weight: 500;
-    margin-top: 40px;
-
-    @media (prefers-color-scheme: dark) {
-        background-color: #96b7af;
-      }
-}
-
-.formulario{
-    width: 70%;
-}
-
-.formulario input{
-    height: 50px;
-    border-radius: 15px;
-    border: none;
-    padding: 10px;
-    outline-color: #51877a;
-    @media (prefers-color-scheme: dark) {
-        outline-color: #96b7af;
-      }
-}
-
-
-
-
-.registro{
-    margin-top: 20px;
-    text-align: center;
-    bottom:13%;
-}
\ No newline at end of file
+@use '../../styles/auth-form';
diff --git a/frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.html b/frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.html
index d496b1e..747b772 100644
--- a/frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.html
+++ b/frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.html
@@ -1,66 +1,51 @@
-<body>
-  <!--
-  <div class="encabezado">
-      <h1>
-          ¡Hola!
-      </h1>
-      <h2>
-         Bienvenido a
-         M4RKET
-      </h2>
-  </div>-->
-  <div class="tarjeta">
-    <form (ngSubmit)="sign_up()" [formGroup]="sign_upForm">
-      <h2>Registrarse</h2>
-      <label for="nombre" class="formulario"
-        ><input
-          type="text"
-          name="nombre"
-          id="nombre"
-          formControlName="nombre"
-          placeholder="Nombre"
-      /></label>
-      <label for="apellido" class="formulario"
-        ><input
-          type="text"
-          name="apellido"
-          id="apellido"
-          formControlName="apellido"
-          placeholder="Apellido"
-      /></label>
-      <label for="email" class="formulario"
-        ><input
-          type="email"
-          name="email"
-          id="email"
-          formControlName="email"
-          placeholder="Correo electrónico"
-      /></label>
-      <label for="pwd" class="formulario"
-        ><input
-          type="password"
-          name="pwd"
-          id="pwd"
-          formControlName="pwd"
-          placeholder="Contraseña"
-      /></label>
-      <label for="genero" class="genero"
-        >Género
-        <select name="genero" id="genero" formControlName="genero">
-          <option value="" disabled>Selecciona tu género</option>
-          <option value="Hombre">Hombre</option>
-          <option value="Mujer">Mujer</option>
-        </select>
-      </label>
-      <div id="avisos" role="alert" *ngIf="avisoError">
-        <p>{{ avisoError }}</p>
+<main class="auth-page auth-page--registro">
+  <header class="auth-brand">
+    <img src="assets/images/logoM4RKET.webp" alt="" width="48" height="48" />
+    <span>M4RKET</span>
+  </header>
+  <div class="auth-visual" aria-hidden="true">
+    <img src="assets/images/fondo2.jpg" alt="" width="430" height="148" />
+  </div>
+  <section class="auth-panel" aria-labelledby="registro-title">
+    <form (ngSubmit)="sign_up()" [formGroup]="sign_upForm" [attr.aria-busy]="esperando">
+      <h1 id="registro-title">Registrarse</h1>
+      <div class="auth-fields auth-fields--registro">
+        <label for="nombre" class="formulario">
+          <span>Nombre</span>
+          <input type="text" name="nombre" id="nombre" formControlName="nombre" placeholder="Nombre" autocomplete="given-name"
+            [attr.aria-invalid]="sign_upForm.controls.nombre.touched && sign_upForm.controls.nombre.invalid ? 'true' : null" />
+        </label>
+        <label for="apellido" class="formulario">
+          <span>Apellido</span>
+          <input type="text" name="apellido" id="apellido" formControlName="apellido" placeholder="Apellido" autocomplete="family-name"
+            [attr.aria-invalid]="sign_upForm.controls.apellido.touched && sign_upForm.controls.apellido.invalid ? 'true' : null" />
+        </label>
+        <label for="email" class="formulario auth-field-full">
+          <span>Correo electrónico</span>
+          <input type="email" name="email" id="email" formControlName="email" placeholder="Correo electrónico" autocomplete="email"
+            [attr.aria-invalid]="sign_upForm.controls.email.touched && sign_upForm.controls.email.invalid ? 'true' : null" />
+        </label>
+        <label for="pwd" class="formulario auth-field-full">
+          <span>Contraseña</span>
+          <input type="password" name="pwd" id="pwd" formControlName="pwd" placeholder="Contraseña" autocomplete="new-password"
+            [attr.aria-invalid]="sign_upForm.controls.pwd.touched && sign_upForm.controls.pwd.invalid ? 'true' : null" />
+        </label>
+        <label for="genero" class="formulario auth-field-full">
+          <span id="genero-label">Género</span>
+          <select name="genero" id="genero" formControlName="genero" aria-labelledby="genero-label"
+            [attr.aria-invalid]="sign_upForm.controls.genero.touched && sign_upForm.controls.genero.invalid ? 'true' : null">
+            <option value="" disabled>Selecciona tu género</option>
+            <option value="Hombre">Hombre</option>
+            <option value="Mujer">Mujer</option>
+          </select>
+        </label>
       </div>
-      <input type="submit" value="Enviar" class="botonEnviar" [disabled]="esperando" />
+      <div id="avisos" class="auth-errors" role="alert" *ngIf="avisoError"><p>{{ avisoError }}</p></div>
+      <button class="auth-submit" type="submit" [disabled]="esperando">{{ esperando ? 'Creando cuenta…' : 'Crear cuenta' }}</button>
     </form>
-
-    <div class="registro">
+    <div class="auth-footer">
       <p>¿Tienes ya una cuenta?</p>
-      <p><a href="/login">Inicia sesión</a></p>
+      <a href="/login">Inicia sesión</a>
     </div>
-  </div>
-</body>
+  </section>
+</main>
diff --git a/frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.scss b/frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.scss
index 33c4296..1f38fe9 100644
--- a/frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.scss
+++ b/frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.scss
@@ -1,106 +1 @@
-body{
-    background-image: url("../../../../../assets/images/fondo2.jpg");
-    //background-position: top;
-    background-repeat: no-repeat;
-    background-size: contain;
-    background-color: #cccccc;
-    //background-position-y:
-}
-
-.tarjeta{
-    box-shadow: rgba(0, 0, 0, 0.12) 0px 4px 16px;
-    width: 100%;
-    border-radius: 30px 30px 0px 0px;
-    height: 70vh;
-    background: #FAFAF9;
-    position:absolute;
-    bottom:0px;
-
-    @media (prefers-color-scheme: dark) {
-        background: #282828; // Cambia el color de fondo en modo oscuro
-      }
-    }
-form{
-    display: flex;
-    flex-direction: column;
-    align-items: center;
-    justify-content: center;
-}
-
-
-
-form h2{
-    margin-top: 70px;
-}
-
-    form > label{
-        margin: 0.2em;
-        display: inline-flex;
-        flex-direction: column;
-        position: static;
-    }
-        input[type='submit']{
-            margin-top: .5em;
-        }
-
-        form > p{
-            font-size: small;
-        }
-
-    #avisos{
-        font-size: small;
-        color: red;
-    }
-a{
-    color: #51878a;
-    @media (prefers-color-scheme: dark) {
-        color: #96b7af; // Cambia el color de fondo en modo oscuro
-      }
-}
-
-p{
-    margin: 0;
-}
-
-.recuerdame:checked{
-    accent-color: #51877a;
-    @media (prefers-color-scheme: dark) {
-        accent-color: #96b7af;
-      }
-}
-
-.botonEnviar{
-    width: 70%;
-    height: 50px;
-    border-radius: 15px;
-    background-color: #51877a;
-    font-size: 25px;
-    color: white;
-    font-weight: 500;
-
-    @media (prefers-color-scheme: dark) {
-        background-color: #96b7af;
-      }
-}
-
-.formulario{
-    width: 70%;
-}
-
-.formulario input{
-    height: 50px;
-    border-radius: 15px;
-    border: none;
-    padding: 10px;
-    outline-color: #51877a;
-    @media (prefers-color-scheme: dark) {
-        outline-color: #96b7af;
-      }
-}
-
-
-.registro{
-    margin-top: 20px;
-    text-align: center;
-    bottom:13%;
-}
\ No newline at end of file
+@use '../../styles/auth-form';
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.html b/frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.html
index 8df6356..31d8e52 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.html
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.html
@@ -4,12 +4,13 @@
       [attr.inert]="mapa.escenaLista ? null : ''"
       [attr.aria-hidden]="mapa.escenaLista ? null : 'true'">
       <div class="boton-desplegar">
-        <input id="menu" type="checkbox" aria-label="Menú de lista" />
+        <input id="menu" type="checkbox" aria-label="Menú de la aplicación" aria-controls="acciones-menu" />
         <label for="menu"></label>
-        <div class="menu">
+        <div class="menu" id="acciones-menu">
           <ul>
-            <button (click)="borrarProductosCompradosEnServidorHome();">Quitar Compras</button>
-            <button (click)="BorrarListaCompraCompleta();">Borrar Lista Completa</button>
+            <li><button type="button" (click)="borrarProductosCompradosEnServidorHome();">Quitar Compras</button></li>
+            <li><button type="button" (click)="BorrarListaCompraCompleta();">Borrar Lista Completa</button></li>
+            <li><button type="button" class="cerrar-sesion" (click)="drawerComponent.logoutAndRedirectToLogin()">Cerrar sesión</button></li>
           </ul>
         </div>
       </div>
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.scss b/frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.scss
index 442cde8..3ce5a4e 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.scss
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.scss
@@ -406,3 +406,10 @@ label:after {
 .boton-desplegar:focus-within { outline: 2px solid var(--m4-acento); outline-offset: 2px; border-radius: 8px; }
 .menu button:hover { background: var(--m4-control); }
 .menu button:focus-visible { outline: 2px solid var(--m4-acento); outline-offset: -2px; }
+
+// Cerrar sesión se separa de las operaciones de compra, al final del menú.
+.menu > ul { list-style: none; }
+.menu li:last-child { margin-top: 6px; padding-top: 6px; border-top: 1px solid var(--m4-linea); }
+.menu .cerrar-sesion { color: #963f3b; background: #f6eeea; }
+.menu .cerrar-sesion:hover, .menu .cerrar-sesion:active { background: #f0e2dd; }
+.menu .cerrar-sesion:focus-visible { outline-color: #963f3b; }
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
index 1006c7d..aec25ad 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html
@@ -39,9 +39,6 @@
           <ion-searchbar [value]="valueBusquedaInput" (ionInput)="getBusquedaProducto($event.detail.value)" [debounce]="50" show-clear-button="never" show-cancel-button="focus" cancel-button-text="Cancelar"
             aria-label="Buscar un producto" placeholder="Buscar un producto" class="buscador" (ionFocus)="EliminarProductoSelect(); mostrarBusqueda = true; toggleDrawer2(1)" (ionCancel)="borrarBusqueda();">
           </ion-searchbar>
-
-
-          <button type="button" class="profile" #profile aria-label="Cerrar sesión" (click)="logoutAndRedirectToLogin();"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4H4v16h5m5-12 4 4-4 4m-6-4h14"/></svg></button>
         </div>

 <div class="drawer" #drawer>
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss
index b6bd65e..e72b1f2 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss
@@ -261,7 +261,6 @@ opacity: 1;

 // Superficies y controles de la vista principal, con la paleta del boceto aprobado.

-.buscador-superior .profile { flex-shrink: 0; }

 .tarjeta {
   width: 100%; height: 100%; min-height: 0; box-sizing: border-box;
@@ -300,11 +299,6 @@ ion-searchbar.buscador {
   font-size: 16px;
 }

-.profile {
-  flex: 0 0 48px; display: flex; justify-content: center; align-items: center;
-  min-height: 48px; width: 48px; padding: 0; border: 1px solid var(--m4-linea);
-  border-radius: 14px; background: transparent; color: var(--m4-tinta); cursor: pointer;
-}

 .recientes.cabecera-panel {
   flex-shrink: 0; padding: 0 16px 8px;
@@ -448,7 +442,7 @@ ion-searchbar.buscador {
 .precio-anterior { margin-left: 8px; text-decoration: line-through; color: var(--m4-secundario); }
 .contenido-drawer { scrollbar-width: thin; scrollbar-color: var(--m4-linea) transparent; }
 .producto-container:last-child { border-bottom: 0; }
-.add2 button:hover, .add:hover, .profile:hover { filter: brightness(0.96); }
+.add2 button:hover, .add:hover { filter: brightness(0.96); }
 button:focus-visible { outline: 2px solid var(--m4-acento); outline-offset: -2px; }
 ::selection { color: var(--m4-sobre-acento); background: var(--m4-acento); }
diff --git a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
index 5dbb797..672d0d6 100644
--- a/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
+++ b/frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts
@@ -123,7 +123,6 @@ export class DrawerComponent implements AfterViewInit, OnInit, OnDestroy {
   // @Output('openStateChanged') openState: EventEmitter<boolean> = new EventEmitter();
   @ViewChild('chatbot', { read: ElementRef }) chatbot!: ElementRef;
   @ViewChild('lista', { read: ElementRef }) lista!: ElementRef;
-  @ViewChild('profile', { read: ElementRef }) profile!: ElementRef;

   isOpen = false;
   openHeight = 0;
diff --git a/frontend/user-view/VersionMovil/src/app/features/auth/styles/_auth-form.scss b/frontend/user-view/VersionMovil/src/app/features/auth/styles/_auth-form.scss
new file mode 100644
--- /dev/null
+++ b/frontend/user-view/VersionMovil/src/app/features/auth/styles/_auth-form.scss
@@ -0,0 +1,131 @@
+:host {
+  display: block;
+  height: 100%;
+  overflow-y: auto;
+  overscroll-behavior-y: contain;
+  color-scheme: light;
+  --m4-fondo: #f7f6f0;
+  --m4-superficie: #fcfbf7;
+  --m4-tinta: #214b42;
+  --m4-secundario: #637367;
+  --m4-linea: #d6dacd;
+  --m4-control: #e5e9dd;
+  --m4-acento: #214b42;
+  --m4-error: #963f3b;
+  color: var(--m4-tinta);
+  background: var(--m4-fondo);
+  caret-color: var(--m4-acento);
+  scrollbar-width: thin;
+  scrollbar-color: var(--m4-linea) transparent;
+}
+
+.auth-page {
+  display: flex;
+  flex-direction: column;
+  min-height: 100%;
+  box-sizing: border-box;
+  padding-top: max(12px, env(safe-area-inset-top));
+}
+
+.auth-brand {
+  display: flex;
+  align-items: center;
+  justify-content: center;
+  gap: 8px;
+  min-height: 64px;
+  padding: 0 24px 12px;
+  color: var(--m4-tinta);
+  font-size: 24px;
+  font-weight: 700;
+  letter-spacing: -0.03em;
+}
+
+.auth-brand img { width: 48px; height: 48px; object-fit: contain; }
+.auth-visual { flex: 0 0 148px; overflow: hidden; background: var(--m4-control); }
+.auth-visual img { display: block; width: 100%; height: 148px; object-fit: cover; object-position: center 36%; }
+.auth-page--registro .auth-visual { flex-basis: 112px; }
+.auth-page--registro .auth-visual img { height: 112px; }
+
+.auth-panel {
+  position: relative;
+  flex: 1;
+  display: flex;
+  flex-direction: column;
+  justify-content: center;
+  gap: 24px;
+  margin-top: -20px;
+  padding: 32px 24px max(28px, env(safe-area-inset-bottom));
+  border-radius: 24px 24px 0 0;
+  background: var(--m4-superficie);
+}
+
+form, .auth-footer { width: 100%; max-width: 382px; margin-inline: auto; }
+h1 { margin: 0 0 28px; color: var(--m4-tinta); font-size: 28px; line-height: 1.2; font-weight: 700; letter-spacing: -0.03em; }
+.auth-fields { display: grid; gap: 16px; }
+.auth-fields--registro { grid-template-columns: repeat(2, minmax(0, 1fr)); }
+.auth-field-full { grid-column: 1 / -1; }
+.formulario { display: flex; flex-direction: column; gap: 8px; min-width: 0; margin: 0; color: var(--m4-tinta); font-size: 14px; line-height: 1.4; font-weight: 500; }
+
+.formulario input, .formulario select {
+  width: 100%;
+  height: 50px;
+  box-sizing: border-box;
+  border: 1px solid var(--m4-linea);
+  border-radius: 14px;
+  padding: 0 14px;
+  background: var(--m4-fondo);
+  color: var(--m4-tinta);
+  font-family: inherit;
+  font-size: 16px;
+  font-weight: 400;
+  line-height: normal;
+  accent-color: var(--m4-acento);
+}
+
+.formulario select { padding-right: 8px; }
+.formulario input::placeholder { color: var(--m4-secundario); opacity: 1; }
+.formulario input:hover, .formulario select:hover { border-color: var(--m4-secundario); }
+.formulario [aria-invalid="true"] { border-color: var(--m4-error); }
+.formulario input:focus, .formulario select:focus { outline: 2px solid var(--m4-acento); outline-offset: 2px; border-color: var(--m4-acento); }
+.auth-remember { display: flex; align-items: center; gap: 10px; min-height: 44px; margin-top: 12px; color: var(--m4-secundario); font-size: 14px; cursor: pointer; }
+.auth-remember input { width: 18px; height: 18px; margin: 0; accent-color: var(--m4-acento); }
+.auth-remember input:focus-visible { outline: 2px solid var(--m4-acento); outline-offset: 3px; }
+.auth-errors { color: var(--m4-error); font-size: 14px; line-height: 1.5; }
+.auth-errors p { margin: 8px 0 0; }
+
+.auth-submit {
+  width: 100%;
+  min-height: 50px;
+  margin-top: 24px;
+  border: 0;
+  border-radius: 14px;
+  padding: 12px 16px;
+  background: var(--m4-acento);
+  color: #ffffff;
+  font-family: inherit;
+  font-size: 16px;
+  line-height: 1.5;
+  font-weight: 600;
+  cursor: pointer;
+}
+
+.auth-submit:hover:not(:disabled) { background: #193e36; }
+.auth-submit:active:not(:disabled) { background: #12312a; }
+.auth-submit:disabled { opacity: 0.65; cursor: wait; }
+.auth-submit:focus-visible, .auth-footer a:focus-visible { outline: 2px solid var(--m4-acento); outline-offset: 4px; }
+.auth-footer { text-align: center; color: var(--m4-secundario); font-size: 14px; line-height: 1.5; }
+.auth-footer p { margin: 0; }
+.auth-footer a { display: inline-flex; align-items: center; justify-content: center; min-height: 44px; color: var(--m4-tinta); font-weight: 600; text-decoration-thickness: 1px; text-underline-offset: 4px; }
+.auth-footer a:hover { text-decoration-thickness: 2px; }
+::selection { color: var(--m4-tinta); background: var(--m4-control); }
+
+@media (max-width: 359px) {
+  .auth-panel { padding-inline: 20px; }
+  .auth-fields--registro { grid-template-columns: minmax(0, 1fr); }
+}
+
+@media (max-height: 600px) {
+  .auth-visual, .auth-page--registro .auth-visual { flex-basis: 80px; }
+  .auth-visual img, .auth-page--registro .auth-visual img { height: 80px; }
+  .auth-panel { justify-content: flex-start; }
+}
```
