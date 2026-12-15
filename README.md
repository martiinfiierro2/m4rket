# m4rket

Proyecto académico del equipo **4AM · ABP 2023/24**, recuperado y actualizado para mostrarlo en el portfolio. Permite localizar productos dentro de un supermercado 3D, gestionar una lista de compra y administrar el catálogo y sus estadísticas de interacción.

La etiqueta **original-abp-2024** conserva el trabajo original del equipo; la recuperación y las mejoras posteriores parten de ella. La aplicación utiliza datos de demostración sin marcas comerciales. Hay 164 productos: cuatro en cada una de las 41 posiciones de la maqueta.

Se ha corregido el renderizado que forzaba revisiones continuas de Angular y se han [pulido las imágenes de los productos](./docs/capturas/productos-genericos.png). Las medidas y el código cambiado están en el núcleo 53 del [registro de cambios](./docs/cambios.md).

**Probar la app: [m4rket.vercel.app/demo](https://m4rket.vercel.app/demo)**, sin registrarse: cada visita recibe su propia cuenta de ejemplo, que se borra al día siguiente. También se puede crear una cuenta en la app. El panel de administración no está publicado: solo funciona en local.

![App con el supermercado 3D](./docs/capturas/app-mapa.png)

## Arrancar

Requisitos: Node.js 24 y una base Postgres, por ejemplo en el plan gratuito de Neon. Desde la raíz del repositorio:

```powershell
npm run setup
# Completa backend/.env.local con las direcciones de la base.
npm run db:migrar
npm run db:semilla
npm start
```

En una instalación ya preparada basta ejecutar npm start.

| Servicio | Dirección |
| --- | --- |
| Web pública y panel de trabajadores | http://127.0.0.1:4200 |
| App Ionic en navegador | http://127.0.0.1:4201 |
| API compartida | http://127.0.0.1:3030/api |

La [guía local](./README_LOCAL.md) explica la importación, las cuentas demo y la configuración. La raíz /api no es una página; para comprobar la conexión utiliza /api/dataset/productos.

## Qué incluye

- Acceso y registro con contraseñas propias, sesión y roles existentes. «Probar sin registrarse» crea una cuenta demo para esa visita.
- Supermercado WebGL2 con muebles OBJ, relleno, iluminación, giro y zoom hacia el cursor.
- Lista, cantidades, comprado, búsqueda y favoritos. La búsqueda conserva texto y resultados al añadir o consultar productos; la X devuelve a Tu Lista. Drawer con tres alturas que se superpone al mapa.
- Productos de la misma ubicación agrupados en una pila compacta: portada por orden de alta, todas las fotos al abrir y X de cierre. El mapa se bloquea mientras la pila está desplegada.
- Panel de productos, ubicaciones, promociones, tipos y cuentas según el rol. Un producto tiene como máximo una ubicación; una ubicación puede contener varios productos.
- Estadísticas web calculadas a partir de los eventos guardados en Postgres, con filtros, comparaciones, series y rankings.

## Organización

```text
m4rket/
├── api/           Función de Vercel que publica la API de la app.
├── backend/       API Express, modelos y consultas Sequelize.
├── frontend/      Web Angular y app Ionic con el motor activo.
├── database/      Migraciones y datos de demostración.
├── scripts/       Preparación, arranque, compilación y comprobación.
├── uploads/       Fotografías que utiliza el catálogo.
└── docs/          Arquitectura, cambios, pruebas, bocetos y capturas.
```

Las dependencias, compilaciones, configuración privada y respaldos locales están ignorados por Git. Consulta el [mapa de carpetas](./docs/estructura.md).

## Publicación

La app y su API reducida están en Vercel; los datos, en Postgres de Neon, ambos en Frankfurt. Solo se publica la rama main, que admite cambios únicamente mediante una petición de cambios, y cada versión espera una aprobación manual en Vercel. El [diario del despliegue](./docs/despliegue.md) explica las decisiones y la revisión de seguridad.

## Quiero cambiar…

| Quiero cambiar… | Archivo |
| --- | --- |
| Qué puede hacer la app desde internet | [backend/routes/publicas](./backend/routes/publicas) |
| Permisos, validaciones y otras partes de la API | Tabla de [backend/README.md](./backend/README.md) |
| Compilación, región, rutas, caché y cabeceras de Vercel | [vercel.json](./vercel.json) |
| Tablas de la base | Un archivo nuevo en [database/migraciones](./database/migraciones) |
| Catálogo y datos de ejemplo | [scripts/generar-catalogo-demo.cjs](./scripts/generar-catalogo-demo.cjs), que escribe [catalogo.sql](./database/catalogo.sql) y la lista de ejemplo |
| Dibujo, colores y sellos de los iconos de producto | `AJUSTES` de [scripts/iconos-catalogo.cjs](./scripts/iconos-catalogo.cjs); después, `node scripts/generar-catalogo-demo.cjs` |
| Menú de la app (cierre con la X o tocando fuera) | [pages/home](./frontend/user-view/VersionMovil/src/app/features/supermercado/pages/home) |
| Tamaños del acceso y del registro en pantallas bajas | `AJUSTES` de [_auth-form.scss](./frontend/user-view/VersionMovil/src/app/features/auth/styles/_auth-form.scss) |
| Cuenta demo: duración y lista de ejemplo | [backend/config/demo.js](./backend/config/demo.js) |
| Variables de entorno | [backend/.env.example](./backend/.env.example) y tu backend/.env.local |
| Puertos y comandos de la raíz | [scripts/local.cjs](./scripts/local.cjs) |
| Lista, búsqueda y ficha de la app | [components/drawer](./frontend/user-view/VersionMovil/src/app/features/supermercado/components/drawer) |
| Mapa 3D | [engine](./frontend/user-view/VersionMovil/src/app/features/supermercado/engine): `scene`, `entities` y `rendering` |
| Colores y estilos generales de la app | [theme](./frontend/user-view/VersionMovil/src/theme) y [global.scss](./frontend/user-view/VersionMovil/src/global.scss) |
| Pantallas del panel | [pages](./frontend/admin-view/frontEnd/src/app/pages) |

## Documentación esencial

| Documento | Contenido |
| --- | --- |
| [Instalación y uso local](./README_LOCAL.md) | Preparar la base y arrancar desde otra copia |
| [Diario del despliegue](./docs/despliegue.md) | Qué se ha cambiado para publicarlo y por qué |
| [Arquitectura y flujo de datos](./docs/arquitectura.md) | Tecnologías, relaciones y esquemas |
| [Cambios realizados](./docs/cambios.md) | Qué se corrigió y por qué, incluidos los núcleos 1–60 |
| [Fórmulas estadísticas](./docs/estadisticas.txt) | Cómo se calcula cada indicador |
| [Pruebas y alcance](./docs/pruebas.md) | Comprobaciones finales y límites |
| [Diseño y capturas](./docs/diseno/README.md) | Ocho bocetos seleccionados y pantallas reales |

## Alcance del portfolio

Se presenta como localización visual y lista de compra con administración y analítica de interacciones. El supermercado es una maqueta; el relleno visual no equivale al stock. Las marcas de compra representan acciones de la app. El listado y las exportaciones del dataset público funcionan; su buscador y su ficha permanecen incompletos.

OVH, Prometheus, chatbot, dominio y pruebas en teléfono físico quedan fuera de esta entrega local. Los proyectos Android/iOS originales se conservan; no se acredita una nueva compilación nativa. El servidor comprueba los roles y cada persona solo accede a su lista; la administración está separada de la API de la app.

La raíz conserva la [licencia del proyecto](./LICENSE); las atribuciones adicionales están en [docs/licencias](./docs/licencias/README.md).
