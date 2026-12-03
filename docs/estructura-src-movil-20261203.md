# Organización del `src` de la app móvil

Actualizado el 03/12/2026. La reorganización se aplicó el 02/12 y quedó incorporada, junto con los cambios posteriores del usuario, en el commit `fba87324` de la rama `local`.

La carpeta descrita es `frontend/user-view/VersionMovil/src`. La API está en `backend` y la web de administración en `frontend/admin-view/frontEnd`; sus carpetas no forman parte de esta reorganización.

## Estructura actual

```text
src/
├── app/
│   ├── app.component.*          Componente raíz de Ionic.
│   ├── app.module.ts           Módulo de arranque.
│   ├── app-routing.module.ts   Rutas de la aplicación.
│   ├── core/
│   │   ├── guards/             Acceso y comprobación de sesión.
│   │   └── services/           Usuarios, productos, ubicaciones y estadísticas de la API.
│   ├── features/
│   │   ├── auth/
│   │   │   ├── pages/
│   │   │   │   ├── login/
│   │   │   │   ├── recovery/
│   │   │   │   └── sign-up/
│   │   │   └── styles/_auth-form.scss  Estilos compartidos del acceso.
│   │   └── supermercado/
│   │       ├── pages/home/     Pantalla que reúne mapa y panel de productos.
│   │       ├── components/
│   │       │   ├── drawer/     Lista, búsqueda y ficha de producto.
│   │       │   ├── motor/      Componente Angular que monta el supermercado.
│   │       │   └── shared-components.module.ts
│   │       ├── engine/
│   │       │   ├── scene/      Nodos y coordinación de la escena.
│   │       │   ├── entities/   Cámara, luces, modelos y entidad base.
│   │       │   ├── rendering/  Mallas y cálculo de encuadre.
│   │       │   ├── resources/  Carga de modelos, texturas, materiales y shaders.
│   │       │   └── tsconfig.json
│   │       └── services/       Coordinación del motor, modelo, pines y rotación.
│   └── shared/layouts/
│       ├── auth-layout/
│       └── user-layout/
├── assets/
│   ├── icon/
│   ├── images/
│   ├── motor/
│   │   ├── objetos/
│   │   ├── shaders/
│   │   └── texturas/
│   └── shapes.svg
├── environments/              Configuración de desarrollo y producción.
├── theme/variables.scss        Variables de Ionic.
├── global.scss                Estilos globales.
└── main.ts, index.html, polyfills.ts, test.ts, zone-flags.ts
```

## Dónde está cada responsabilidad

| Carpeta | Contenido |
| --- | --- |
| `app/core/guards` | Los guards originales de autenticación. |
| `app/core/services` | Servicios HTTP compartidos: usuarios, productos, ubicaciones y estadísticas. |
| `app/features/auth/pages` | Login, registro y la recuperación original. El traslado no completa funcionalidades que estuvieran pendientes. |
| `app/features/auth/styles` | Parcial común de presentación de login y registro, añadido en el [bloque de acceso del 03/12](./acceso-registro-menu-20261203.md). |
| `app/features/supermercado/pages/home` | Composición de la pantalla y sus contadores, temporizador y acciones de lista existentes. |
| `app/features/supermercado/components/drawer` | Panel arrastrable, búsqueda, lista y ficha de producto. |
| `app/features/supermercado/components/motor` | Integración de Angular con el motor, carga de la escena y gestos. |
| `app/features/supermercado/engine/scene` | `TNodo`, `TMotorTAG` y las pruebas existentes de estructuras. |
| `app/features/supermercado/engine/entities` | `TEntidad`, `ECamara`, `ELuz` y `EModelo`. |
| `app/features/supermercado/engine/rendering` | `Malla`, sus pruebas y `encuadre-estable`. |
| `app/features/supermercado/engine/resources` | Gestor de recursos y clases de carga; conserva sus pruebas existentes. |
| `app/features/supermercado/services` | Servicios ligados al supermercado, incluido el código original de `ModeloService`. |
| `app/shared/layouts` | Layouts originales de autenticación y usuario. |

Se reubicaron 54 archivos. Las importaciones locales se ajustaron a los destinos nuevos y se actualizaron las rutas relativas de los fondos de login y registro. Las plantillas, los recursos de `assets` y la lógica se conservaron durante ese traslado. Los cambios funcionales posteriores del usuario se describen más abajo.

Dos nombres de archivo quedaron normalizados: `TRecrusoShader.ts` pasó a `TRecursoShader.ts`, y `pinService.service.ts` a `pin.service.ts`. Los nombres de las clases y sus métodos se conservan.

## Configuración y recursos

[environment.ts](../frontend/user-view/VersionMovil/src/environments/environment.ts) y [environment.prod.ts](../frontend/user-view/VersionMovil/src/environments/environment.prod.ts) son las dos configuraciones de entorno. Se retiraron las copias duplicadas de `app/environments` después de comprobar que sus valores coincidían con los archivos correspondientes de `src/environments`. La API sigue usando `/api`; la sustitución de producción permanece definida en [angular.json](../frontend/user-view/VersionMovil/angular.json).

Se mantienen las entradas estándar de Ionic: [global.scss](../frontend/user-view/VersionMovil/src/global.scss) y [theme/variables.scss](../frontend/user-view/VersionMovil/src/theme/variables.scss). No se creó una carpeta nueva de estilos.

Los 36 archivos originales de `assets` conservaron sus rutas y contenido durante la reorganización. Las peticiones del motor siguen apuntando a `assets/motor/objetos`, `assets/motor/shaders` y `assets/motor/texturas`; las fotografías recuperadas siguen sirviéndose desde `/api/uploads/fotoproducto`.

El archivo [engine/tsconfig.json](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/tsconfig.json) conserva la configuración antigua ES5/CommonJS del motor. El arranque y las compilaciones de Ionic utilizan la [configuración Angular del proyecto](../frontend/user-view/VersionMovil/tsconfig.json). La revisión de esa configuración antigua sigue pendiente: este cierre documental no la renombra ni la elimina.

## Rutas y arranque

Las carpetas nuevas no cambian las URL de la aplicación:

| Destino | URL local |
| --- | --- |
| Login | `http://127.0.0.1:4201/login` |
| Registro | `http://127.0.0.1:4201/registro` |
| Supermercado | `http://127.0.0.1:4201/home` |
| API a través del proxy móvil | `http://127.0.0.1:4201/api` |

Las rutas se declaran en [app-routing.module.ts](../frontend/user-view/VersionMovil/src/app/app-routing.module.ts). La instalación y el arranque siguen explicados en [README_LOCAL.md](../README_LOCAL.md); desde la raíz se utiliza `npm start` con MariaDB preparada.

## Cambios posteriores del usuario y alcance de esta entrega

El commit `fba87324` incorpora también los cambios del usuario en el drawer: `productosLista` alimenta la vista «Tu Lista» y los botones «Pendiente/Comprado» permiten cambiar el estado desde cada fila. No se deben atribuir estos cambios funcionales al movimiento de carpetas.

Por indicación expresa del usuario se conservan favoritos, consultas estadísticas y métodos existentes aunque actualmente no se utilicen en la vista principal. Tampoco se cambia la orientación de las imágenes.

Este cierre del 03/12 modifica únicamente documentación y enlaces. Registra como pendiente la coherencia entre lista y pin si falla una consulta de ficha después de guardar una compra; ese caso se detectó en la revisión y no se corrige en este bloque. La revisión visual actual sigue pendiente de ejecutar con la app arrancada.

## Comprobaciones y fechas

- El 02/12, después de la reorganización y antes de los cambios posteriores del usuario: compilación móvil de producción correcta, 35 pruebas existentes y lint dirigido correctos. La comparación estructural comprobó 47 TypeScript con la lógica conservada, 100 importaciones locales resueltas, 10 plantillas sin cambios y 36 recursos de `assets` idénticos. También se comprobaron login, registro y 17 casos de navegador con API simulada.
- El 03/12, sobre el código del commit `fba87324`: comprobación de tipos y plantillas con `ngc --noEmit` correcta y revisión de lógica aislada. El marcado, desmarcado, cantidades y contador funcionaron en el recorrido normal. No se atribuye a este estado una compilación completa o una prueba visual nuevas.
- En este bloque documental se comprueban los destinos de los enlaces internos, las referencias a líneas de código y la conservación de todos los archivos de `src` y de `README_LOCAL.md`.

[Resumen de la verificación documental](./estructura-src-movil-20261203.json).

## Mapa de archivos reubicados

Las rutas de la tabla son relativas a `frontend/user-view/VersionMovil/src`. Los enlaces de destino abren los archivos actuales. Los apartados históricos del README y de las auditorías describen el estado de su fecha; sus enlaces al código se han actualizado para que sigan siendo navegables.

| Origen | Destino actual |
| --- | --- |
| `app/auth/login/login.component.html` | [app/features/auth/pages/login/login.component.html](../frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.html) |
| `app/auth/login/login.component.scss` | [app/features/auth/pages/login/login.component.scss](../frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.scss) |
| `app/auth/login/login.component.ts` | [app/features/auth/pages/login/login.component.ts](../frontend/user-view/VersionMovil/src/app/features/auth/pages/login/login.component.ts) |
| `app/auth/recovery/recovery.component.html` | [app/features/auth/pages/recovery/recovery.component.html](../frontend/user-view/VersionMovil/src/app/features/auth/pages/recovery/recovery.component.html) |
| `app/auth/recovery/recovery.component.scss` | [app/features/auth/pages/recovery/recovery.component.scss](../frontend/user-view/VersionMovil/src/app/features/auth/pages/recovery/recovery.component.scss) |
| `app/auth/recovery/recovery.component.ts` | [app/features/auth/pages/recovery/recovery.component.ts](../frontend/user-view/VersionMovil/src/app/features/auth/pages/recovery/recovery.component.ts) |
| `app/auth/sign-up/sign-up.component.html` | [app/features/auth/pages/sign-up/sign-up.component.html](../frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.html) |
| `app/auth/sign-up/sign-up.component.scss` | [app/features/auth/pages/sign-up/sign-up.component.scss](../frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.scss) |
| `app/auth/sign-up/sign-up.component.ts` | [app/features/auth/pages/sign-up/sign-up.component.ts](../frontend/user-view/VersionMovil/src/app/features/auth/pages/sign-up/sign-up.component.ts) |
| `app/components/drawer/drawer.component.html` | [app/features/supermercado/components/drawer/drawer.component.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.html) |
| `app/components/drawer/drawer.component.scss` | [app/features/supermercado/components/drawer/drawer.component.scss](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.scss) |
| `app/components/drawer/drawer.component.ts` | [app/features/supermercado/components/drawer/drawer.component.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer/drawer.component.ts) |
| `app/components/motor/clases/ECamara.ts` | [app/features/supermercado/engine/entities/ECamara.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/entities/ECamara.ts) |
| `app/components/motor/clases/ELuz.ts` | [app/features/supermercado/engine/entities/ELuz.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/entities/ELuz.ts) |
| `app/components/motor/clases/EModelo.ts` | [app/features/supermercado/engine/entities/EModelo.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/entities/EModelo.ts) |
| `app/components/motor/clases/encuadre-estable.ts` | [app/features/supermercado/engine/rendering/encuadre-estable.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/rendering/encuadre-estable.ts) |
| `app/components/motor/clases/Malla.spec.ts` | [app/features/supermercado/engine/rendering/Malla.spec.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/rendering/Malla.spec.ts) |
| `app/components/motor/clases/Malla.ts` | [app/features/supermercado/engine/rendering/Malla.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/rendering/Malla.ts) |
| `app/components/motor/clases/MotorEstructuras.spec.ts` | [app/features/supermercado/engine/scene/MotorEstructuras.spec.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/scene/MotorEstructuras.spec.ts) |
| `app/components/motor/clases/TEntidad.ts` | [app/features/supermercado/engine/entities/TEntidad.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/entities/TEntidad.ts) |
| `app/components/motor/clases/TGestorRecursos.ts` | [app/features/supermercado/engine/resources/TGestorRecursos.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/resources/TGestorRecursos.ts) |
| `app/components/motor/clases/TMotorTAG.ts` | [app/features/supermercado/engine/scene/TMotorTAG.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/scene/TMotorTAG.ts) |
| `app/components/motor/clases/TNodo.ts` | [app/features/supermercado/engine/scene/TNodo.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/scene/TNodo.ts) |
| `app/components/motor/clases/TRecrusoShader.ts` | [app/features/supermercado/engine/resources/TRecursoShader.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/resources/TRecursoShader.ts) |
| `app/components/motor/clases/TRecurso.ts` | [app/features/supermercado/engine/resources/TRecurso.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/resources/TRecurso.ts) |
| `app/components/motor/clases/TRecursoMalla.ts` | [app/features/supermercado/engine/resources/TRecursoMalla.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/resources/TRecursoMalla.ts) |
| `app/components/motor/clases/TRecursoMaterial.ts` | [app/features/supermercado/engine/resources/TRecursoMaterial.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/resources/TRecursoMaterial.ts) |
| `app/components/motor/clases/TRecursoTextura.spec.ts` | [app/features/supermercado/engine/resources/TRecursoTextura.spec.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/resources/TRecursoTextura.spec.ts) |
| `app/components/motor/clases/TRecursoTextura.ts` | [app/features/supermercado/engine/resources/TRecursoTextura.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/resources/TRecursoTextura.ts) |
| `app/components/motor/clases/tsconfig.json` | [app/features/supermercado/engine/tsconfig.json](../frontend/user-view/VersionMovil/src/app/features/supermercado/engine/tsconfig.json) |
| `app/components/motor/motor.component.html` | [app/features/supermercado/components/motor/motor.component.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.html) |
| `app/components/motor/motor.component.scss` | [app/features/supermercado/components/motor/motor.component.scss](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.scss) |
| `app/components/motor/motor.component.ts` | [app/features/supermercado/components/motor/motor.component.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/motor/motor.component.ts) |
| `app/components/shared-components.module.ts` | [app/features/supermercado/components/shared-components.module.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/components/shared-components.module.ts) |
| `app/guards/auth.guard.ts` | [app/core/guards/auth.guard.ts](../frontend/user-view/VersionMovil/src/app/core/guards/auth.guard.ts) |
| `app/home/home-routing.module.ts` | [app/features/supermercado/pages/home/home-routing.module.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home-routing.module.ts) |
| `app/home/home.module.ts` | [app/features/supermercado/pages/home/home.module.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.module.ts) |
| `app/home/home.page.html` | [app/features/supermercado/pages/home/home.page.html](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.html) |
| `app/home/home.page.scss` | [app/features/supermercado/pages/home/home.page.scss](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.scss) |
| `app/home/home.page.ts` | [app/features/supermercado/pages/home/home.page.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home/home.page.ts) |
| `app/layouts/auth-layout/auth-layout.component.html` | [app/shared/layouts/auth-layout/auth-layout.component.html](../frontend/user-view/VersionMovil/src/app/shared/layouts/auth-layout/auth-layout.component.html) |
| `app/layouts/auth-layout/auth-layout.component.scss` | [app/shared/layouts/auth-layout/auth-layout.component.scss](../frontend/user-view/VersionMovil/src/app/shared/layouts/auth-layout/auth-layout.component.scss) |
| `app/layouts/auth-layout/auth-layout.component.ts` | [app/shared/layouts/auth-layout/auth-layout.component.ts](../frontend/user-view/VersionMovil/src/app/shared/layouts/auth-layout/auth-layout.component.ts) |
| `app/layouts/user-layout/user-layout.component.html` | [app/shared/layouts/user-layout/user-layout.component.html](../frontend/user-view/VersionMovil/src/app/shared/layouts/user-layout/user-layout.component.html) |
| `app/layouts/user-layout/user-layout.component.scss` | [app/shared/layouts/user-layout/user-layout.component.scss](../frontend/user-view/VersionMovil/src/app/shared/layouts/user-layout/user-layout.component.scss) |
| `app/layouts/user-layout/user-layout.component.ts` | [app/shared/layouts/user-layout/user-layout.component.ts](../frontend/user-view/VersionMovil/src/app/shared/layouts/user-layout/user-layout.component.ts) |
| `app/services/estadisticas.service.ts` | [app/core/services/estadisticas.service.ts](../frontend/user-view/VersionMovil/src/app/core/services/estadisticas.service.ts) |
| `app/services/modelo.service.ts` | [app/features/supermercado/services/modelo.service.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/services/modelo.service.ts) |
| `app/services/motor.service.ts` | [app/features/supermercado/services/motor.service.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/services/motor.service.ts) |
| `app/services/pinService.service.ts` | [app/features/supermercado/services/pin.service.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/services/pin.service.ts) |
| `app/services/productos.service.ts` | [app/core/services/productos.service.ts](../frontend/user-view/VersionMovil/src/app/core/services/productos.service.ts) |
| `app/services/rotacion.service.ts` | [app/features/supermercado/services/rotacion.service.ts](../frontend/user-view/VersionMovil/src/app/features/supermercado/services/rotacion.service.ts) |
| `app/services/ubicaciones.service.ts` | [app/core/services/ubicaciones.service.ts](../frontend/user-view/VersionMovil/src/app/core/services/ubicaciones.service.ts) |
| `app/services/usuarios.service.ts` | [app/core/services/usuarios.service.ts](../frontend/user-view/VersionMovil/src/app/core/services/usuarios.service.ts) |
