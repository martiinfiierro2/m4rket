# m4rket · CLAUDE.md

Proyecto académico del equipo **4AM · ABP 2023/24** (autoría conjunta), recuperado para mostrarse en el portfolio (`../Portafolio`). Localiza productos en un supermercado 3D (WebGL2), gestiona una lista de compra y ofrece un panel de administración con estadísticas de interacción.

## Ramas y remotos

- La etiqueta **`original-abp-2024`** conserva el trabajo original del equipo. No moverla ni reescribir `main` o las ramas históricas.
- Cada desarrollo va en una rama `feature/<nombre>` creada desde `main` actualizada. `main` está protegida: solo admite cambios por petición de cambios, que fusiona Martín con «Create a merge commit».
- Publicada en https://m4rket.vercel.app. Un merge en `main` compila en Vercel; la versión la publica Martín con **Promote**. Si hay migración, `db:produccion` va antes de publicar.
- Despliegue por fases ([docs/despliegue.md](docs/despliegue.md)): desglosar los pasos y esperar el OK; un commit por paso y un push por fase.
- `origin` = GitHub; `espejo-local` = respaldo del repo original dentro de `.git/`. No tocar el espejo.

## Estructura

- `backend/`: API Express + Sequelize sobre Postgres (Neon), puerto 3030 (`/api`). Config en `backend/.env.local`. Dos entradas: `app/publica.js` (app móvil, la que se publica) y `app/completa.js` (además `routes/admin` y `routes/web`, solo en local).
- `api/index.js` y `vercel.json`: función, compilación, rutas y cabeceras de Vercel. La administración nunca se publica.
- `frontend/admin-view/frontEnd/`: web Angular 17 (pública + panel de trabajadores), puerto 4200.
- `frontend/user-view/VersionMovil/`: app Ionic 7 / Angular 17 con el motor 3D (`MotorComponent`), puerto 4201.
- `database/`: `migraciones/` (una ya aplicada no se edita: se añade otra) `catalogo.sql` (dev y producción) y `semilla.sql` (cuentas y actividad, solo dev). Los productos los escribe `scripts/generar-catalogo-demo.cjs`; sus iconos los dibuja `scripts/iconos-catalogo.cjs`.
- `scripts/local.cjs`: preparación, arranque y compilación; `scripts/base-datos.cjs`: migraciones, semilla y pruebas. `docs/`: arquitectura, cambios por núcleos, pruebas, estadísticas y diario del despliegue.

## Comandos (desde la raíz)

```powershell
npm run setup       # dependencias + backend/.env.local (no toca la base)
npm start           # API + web + app (requiere internet, por Neon)
npm run start:api | start:web | start:mobile
npm run build | build:web | build:mobile | build:vercel
npm run db:migrar | db:semilla   # escriben en la base de DIRECT_URL: pedir confirmación
npm run db:produccion            # escribe en producción: pedir siempre confirmación
npm run check:api   # pruebas de la API en una base temporal que crea y borra
```

## Reglas

- Base de datos: Neon tiene dos ramas de datos, `main` (producción) y `dev`. No escribir en ninguna sin pedirlo. Las pruebas usan la base temporal o simulan las escrituras en el navegador.
- Secretos: solo en `backend/.env.local`, `backend/.env.produccion.local` y Vercel. No mostrarlos ni pedirlos por el chat.
- Permisos: se comprueban en el servidor. La app publicada usa el usuario `m4rket_app`; una tabla nueva de la API pública se añade a `PERMISOS_APP`, y una función, a `FUNCIONES_APP`. El registro público y la demo crean siempre cuentas `usuario`.
- Cuentas demo (`/demo`): una por visita, caducan a las 24 h (`backend/config/demo.js`). La app no puede borrar cuentas: solo ejecutar `borrar_demos_caducadas()`.
- Límites de uso en `backend/config/limites.js`: toda ruta pública nueva que escriba lleva `limitar()`.
- `vercel.json` bloquea scripts externos, en línea y `eval`; cualquier recurso de otro dominio hay que autorizarlo ahí.
- Catálogo de demostración sin marcas comerciales (164 productos, 4 por ubicación). Un producto tiene como máximo una ubicación.
- El bucle de render 3D va fuera de Angular (NgZone); no reintroducir detección de cambios por fotograma.
- Alcance: OVH, Prometheus, chatbot, dominio y compilaciones nativas quedan fuera; no presentarlos como hechos.
- Cada cambio se registra como un núcleo nuevo en `docs/cambios.md` y su verificación en `docs/pruebas.md`. Documentación en español.
- Dejar los servicios del usuario como estaban; cerrar solo los procesos iniciados por Claude.
- No añadir dependencias ni hacer commit/push salvo que se pida.
