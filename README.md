# m4rket

Proyecto académico del equipo **4AM · ABP 2023/24**, recuperado para ejecutarlo en local y mostrarlo en el portfolio. Permite localizar productos dentro de un supermercado 3D, gestionar una lista de compra y administrar el catálogo y sus estadísticas de interacción.

La rama de recuperación es **local**. main y las ramas históricas conservan la referencia del trabajo original. La aplicación utiliza datos de demostración sin marcas comerciales. En esta instalación hay 160 productos: cuatro en cada una de sus 40 ubicaciones. La instalación inicial incluye 164 para las 41 posiciones de la maqueta.

La lista personal está vacía para añadir artículos manualmente; la demo conserva el catálogo completo para pruebas. Se ha corregido el renderizado que forzaba revisiones continuas de Angular y se han [pulido las imágenes de los productos](./docs/capturas/productos-genericos.png). Las medidas y el código cambiado están en el núcleo 53 del [registro de cambios](./docs/cambios.md).

![App con el supermercado 3D](./docs/capturas/app-mapa.png)

## Arrancar

Requisitos: Node.js/npm y MariaDB, por ejemplo mediante XAMPP. Desde la raíz del repositorio:

```powershell
npm run setup
# Configura backend/.env.local e importa database/m4rket_local.sql.
# Inicia MariaDB en XAMPP.
npm start
```

En una instalación ya preparada basta iniciar MariaDB y ejecutar npm start.

| Servicio | Dirección |
| --- | --- |
| Web pública y panel de trabajadores | http://127.0.0.1:4200 |
| App Ionic en navegador | http://127.0.0.1:4201 |
| API compartida | http://127.0.0.1:3030/api |

La [guía local](./README_LOCAL.md) explica la importación, las cuentas demo y la configuración. La raíz /api no es una página; para comprobar la conexión utiliza /api/dataset/productos.

## Qué incluye

- Acceso y registro con contraseñas propias, sesión y roles existentes.
- Supermercado WebGL2 con muebles OBJ, relleno, iluminación, giro y zoom hacia el cursor.
- Lista, cantidades, comprado, búsqueda y favoritos. La búsqueda conserva texto y resultados al añadir o consultar productos; la X devuelve a Tu Lista. Drawer con tres alturas que se superpone al mapa.
- Productos de la misma ubicación agrupados en una pila compacta: portada por orden de alta, todas las fotos al abrir y X de cierre. El mapa se bloquea mientras la pila está desplegada.
- Panel de productos, ubicaciones, promociones, tipos y cuentas según el rol. Un producto tiene como máximo una ubicación; una ubicación puede contener varios productos.
- Estadísticas web calculadas a partir de los eventos guardados en MariaDB, con filtros, comparaciones, series y rankings.

## Organización

```text
m4rket/
├── backend/       API Express, modelos y consultas Sequelize.
├── frontend/      Web Angular y app Ionic con el motor activo.
├── database/      Esquema, datos demo y sustitución del catálogo.
├── scripts/       Preparación, arranque, compilación y comprobación.
├── uploads/       Fotografías que utiliza el catálogo.
└── docs/          Arquitectura, cambios, pruebas, bocetos y capturas.
```

Las dependencias, compilaciones, configuración privada y respaldos locales están ignorados por Git. Consulta el [mapa de carpetas](./docs/estructura.md).

## Documentación esencial

| Documento | Contenido |
| --- | --- |
| [Instalación y uso local](./README_LOCAL.md) | Preparar MariaDB y arrancar desde otra copia |
| [Arquitectura y flujo de datos](./docs/arquitectura.md) | Tecnologías, relaciones y esquemas |
| [Cambios realizados](./docs/cambios.md) | Qué se corrigió y por qué, incluidos los núcleos 1–54 |
| [Fórmulas estadísticas](./docs/estadisticas.txt) | Cómo se calcula cada indicador |
| [Pruebas y alcance](./docs/pruebas.md) | Comprobaciones finales y límites |
| [Diseño y capturas](./docs/diseno/README.md) | Ocho bocetos seleccionados y pantallas reales |

## Alcance del portfolio

Se presenta como localización visual y lista de compra con administración y analítica de interacciones. El supermercado es una maqueta; el relleno visual no equivale al stock. Las marcas de compra representan acciones de la app. El listado y las exportaciones del dataset público funcionan; su buscador y su ficha permanecen incompletos.

OVH, Prometheus, chatbot, dominio y pruebas en teléfono físico quedan fuera de esta entrega local. Los proyectos Android/iOS originales se conservan; no se acredita una nueva compilación nativa. Los roles del servidor mantienen el comportamiento original acordado para esta demostración local.

La raíz conserva la [licencia del proyecto](./LICENSE); las atribuciones adicionales están en [docs/licencias](./docs/licencias/README.md).
