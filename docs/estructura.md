# Organización del repositorio

Actualizado el 14/12/2026.

```text
backend/
  app/           publica.js (app móvil) y completa.js (pública + administración); crear-app.js es lo común.
  routes/
    publicas/    Lo que usa la app: acceso, registro, catálogo, lista propia, eventos y fotos.
    admin/       Gestión del establecimiento; exige rol admin o superAdmin.
    web/         Consulta sin sesión de la página dataset.
  controllers/   Peticiones de usuarios, productos, listas, promociones y estadísticas.
  models/        Diez modelos Sequelize y relaciones.
  services/      Agregación de estadísticas.
  middleware/   Sesión, roles y validación de campos.
  config/       Carga del entorno y comprobación de la clave JWT.
  tests/        Permisos de las dos API y del usuario de Postgres publicado.
  helpers/      Funciones compartidas de autenticación y datos.
  database/     Conexión a Postgres.
  index.js      Arranque local de la API completa.

frontend/admin-view/frontEnd/
  src/app/auth/                  Acceso del personal.
  src/app/layouts/               Estructura privada y estilos compartidos.
  src/app/pages/                 Catálogo, promociones, ubicaciones y estadísticas.
  src/app/productos/             Formularios y ficha de producto.
  src/app/promociones/           Formularios de promociones y tipos.
  src/app/ubicaciones/           Formularios existentes de ubicaciones.
  src/app/dataset/               Ficha pública heredada.
  src/app/services/ y models/    Comunicación HTTP y contratos de datos.
  src/app/commons/ y pagination/ Navegación y controles compartidos.
  src/app/guards/                Acceso y roles de la interfaz.
  src/assets/                   Imágenes, fuentes e iconos usados por la web.

frontend/user-view/VersionMovil/
  src/app/core/                        Guards y servicios de API.
  src/app/features/auth/               Acceso, registro, entrada a la demo (/demo) y estilos compartidos.
  src/app/features/supermercado/
    pages/home/                        Vista que reúne mapa y panel.
    components/drawer/                 Lista, búsqueda y ficha.
    components/motor/                  Integración Angular del supermercado.
    engine/scene/                      Escena, nodos y agrupación de pines.
    engine/entities/                   Cámara, luces y modelos.
    engine/rendering/                  Mallas, matrices y fotos frente a cámara.
    engine/resources/                  Carga y caché de OBJ, imágenes y shaders.
    services/                          Comunicación interna de la vista.
  src/app/shared/                      Layouts existentes.
  src/assets/motor/                    Modelos, texturas y shaders activos.
  src/environments/ y src/theme/       Entorno y estilos de Ionic.
  android/, ios/ y resources/          Fuentes y recursos nativos originales.

api/              Función de Vercel: carga la API pública.
vercel.json       Compilación, región, rutas y cabeceras de la publicación.
database/         Migraciones del esquema, catálogo, semilla con las cuentas y la actividad demo, y manifiesto.
scripts/          Arranque, base de datos, pruebas y generadores de relleno OBJ/catálogo.
uploads/          Fotografías servidas por la API; sus nombres se guardan en la base.
docs/             Arquitectura, cambios, fórmulas, pruebas, diseño y capturas.
```

## Puntos de entrada

- scripts/local.cjs coordina los comandos de la raíz; scripts/base-datos.cjs, las migraciones, la semilla y las pruebas.
- backend/index.js inicia Express. backend/.env.example documenta su configuración; .env.local es privado.
- frontend/admin-view/frontEnd/src/app/app.routes.ts define la web y el panel.
- frontend/user-view/VersionMovil/src/app/app-routing.module.ts define las rutas Ionic.
- engine/scene/gestor-pines.ts gestiona los productos por ubicación; grupos-pines.ts calcula su disposición.
- scripts/generar-productos-lineales.cjs conserva la fuente reproducible del relleno genérico del mapa.
- scripts/generar-catalogo-demo.cjs define 164 productos sin marcas; regenera sus SVG, el SQL y el manifiesto sin acceder a la base.
- scripts/iconos-catalogo.cjs dibuja cada SVG: envase con volumen, color propio de cada variante y sello con lo que la distingue. Colores, sellos y títulos, en su bloque AJUSTES.

## Material retirado de la rama

Compilaciones heredadas dentro de los clientes y de ios/App/App/public, la copia antigua motor_grafico fuera de la app, archivos .DS_Store, carpetas de relleno documents/documentos, informes por etapa, patches y capturas intermedias. Las dependencias y compilaciones actuales se regeneran y están ignoradas. Los archivos TAR locales se conservan de forma privada en .local/archivos-heredados.

Los cambios funcionales y toda la documentación anterior a la limpieza se guardaron en el commit efff0c3e. La etiqueta original-abp-2024 y las ramas históricas conservan el trabajo original. Puedes consultar cualquier material retirado con git show efff0c3e:ruta/del/archivo.

## Criterio para añadir archivos

Código y recursos de ejecución en su proyecto, datos SQL en database, fotos de catálogo en uploads, documentación consolidada en docs, bocetos seleccionados en docs/diseno y capturas reales en docs/capturas. Los logs, pruebas temporales, respaldos privados, node_modules y salidas generadas quedan fuera del versionado.
