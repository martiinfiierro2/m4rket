// Crea las tablas y carga los datos en la base que indique DIRECT_URL.
//   npm run db:migrar     aplica las migraciones pendientes de database/migraciones
//   npm run db:semilla    añade los datos de ejemplo que falten
//   npm run db:produccion prepara la base publicada, con backend/.env.produccion.local
//   npm run check:api     prueba la API en una base temporal, que borra al terminar
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');

const raiz = path.resolve(__dirname, '..');
const modulo = nombre => require(path.join(raiz, 'backend/node_modules', nombre));
modulo('dotenv').config({ path: path.join(raiz, 'backend/.env.local'), quiet: true });
const { Client } = modulo('pg');
const dotenv = modulo('dotenv');
const bcrypt = modulo('bcryptjs');

const BASE_PRUEBAS = 'm4rket_pruebas';
const USUARIO_PRUEBAS = 'm4rket_pruebas_app';
const ENV_PRODUCCION = path.join(raiz, 'backend/.env.produccion.local');
const CATALOGO = ['productos', 'ubicaciones', 'tipo_promocion', 'promociones', 'en_ubicacion', 'en_promocion'];
const TABLAS = ['usuarios', ...CATALOGO, 'lista_compra', 'datos_contadores', 'datos_tiempo'];

// Lo único que puede hacer la app publicada. Al añadir una tabla que use la API pública, hay que sumarla aquí.
const USUARIO_APP = 'm4rket_app';
const PERMISOS_APP = {
    ...Object.fromEntries(CATALOGO.map(tabla => [tabla, 'SELECT'])),
    usuarios: 'SELECT, INSERT',
    datos_contadores: 'SELECT, INSERT',
    lista_compra: 'SELECT, INSERT, UPDATE, DELETE',
    limites_uso: 'SELECT, INSERT, UPDATE, DELETE',
};
// Funciones de la base que puede ejecutar: la de las cuentas demo borra solo las caducadas.
const FUNCIONES_APP = ['borrar_demos_caducadas()'];
const PERSONAL = [
    { id: 2, nombre: 'Álex', email: 'admin@m4rket.test', genero: 'Hombre', rol: 'admin' },
    { id: 3, nombre: 'Marina', email: 'superadmin@m4rket.test', genero: 'Mujer', rol: 'superAdmin' },
];

// Las migraciones necesitan la conexión directa: el agrupador (-pooler) no garantiza una misma sesión.
function direccion(base) {
    if (!process.env.DIRECT_URL) throw new Error('Falta DIRECT_URL en backend/.env.local.');
    const url = new URL(process.env.DIRECT_URL);
    if (base) url.pathname = '/' + base;
    // «verify-full» comprueba también el certificado del servidor, además de cifrar.
    url.searchParams.set('sslmode', 'verify-full');
    return url;
}

async function conectado(url, tarea) {
    const cliente = new Client({ connectionString: url.href });
    await cliente.connect();
    console.log(`Conectado a ${url.hostname.split('.')[0]}, base ${url.pathname.slice(1)}`);
    try { return await tarea(cliente); } finally { await cliente.end(); }
}

// Todo o nada: si algo falla a medias, la base se queda como estaba.
async function enTransaccion(cliente, tarea) {
    await cliente.query('BEGIN');
    try { await tarea(); await cliente.query('COMMIT'); }
    catch (error) { await cliente.query('ROLLBACK'); throw error; }
}

async function migrar(cliente) {
    await cliente.query('CREATE TABLE IF NOT EXISTS migraciones (nombre VARCHAR(255) PRIMARY KEY, aplicada TIMESTAMPTZ NOT NULL DEFAULT NOW())');
    const aplicadas = new Set((await cliente.query('SELECT nombre FROM migraciones')).rows.map(fila => fila.nombre));
    const carpeta = path.join(raiz, 'database/migraciones');
    const pendientes = fs.readdirSync(carpeta).filter(f => f.endsWith('.sql') && !aplicadas.has(f)).sort();
    for (const archivo of pendientes) {
        await enTransaccion(cliente, async () => {
            await cliente.query(fs.readFileSync(path.join(carpeta, archivo), 'utf8'));
            await cliente.query('INSERT INTO migraciones (nombre) VALUES ($1)', [archivo]);
        });
        console.log('Aplicada ' + archivo);
    }
    if (!pendientes.length) console.log('No hay migraciones pendientes.');
}

// Los datos traen su propio id: hay que adelantar el contador para que las altas nuevas no choquen.
async function adelantarContadores(cliente, tablas) {
    for (const tabla of tablas) {
        await cliente.query(`SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), (SELECT COALESCE(MAX(id), 1) FROM ${tabla}))`);
    }
}

async function mostrarRecuentos(cliente) {
    for (const tabla of TABLAS) {
        const { rows } = await cliente.query(`SELECT COUNT(*) AS total FROM ${tabla}`);
        console.log(`  ${tabla}: ${rows[0].total}`);
    }
}

const leerSql = nombre => fs.readFileSync(path.join(raiz, 'database', nombre), 'utf8');

async function sembrar(cliente, clavePersonal = process.env.SUPERADMIN_PASSWORD) {
    if ((clavePersonal || '').length < 16) throw new Error('SUPERADMIN_PASSWORD debe tener al menos 16 caracteres.');
    await enTransaccion(cliente, async () => {
        const pwd = await bcrypt.hash(clavePersonal, 10);
        for (const p of PERSONAL) {
            await cliente.query(`INSERT INTO usuarios (id, nombre, apellido, email, pwd, genero, rol)
                VALUES ($1, $2, 'Demo', $3, $4, $5, $6) ON CONFLICT DO NOTHING`, [p.id, p.nombre, p.email, pwd, p.genero, p.rol]);
        }
        await cliente.query(leerSql('catalogo.sql'));
        await cliente.query(leerSql('semilla.sql'));
        await adelantarContadores(cliente, TABLAS);
    });
    await mostrarRecuentos(cliente);
}

// Un usuario de Postgres creado con SQL nace sin permisos; los que se crean en la web de Neon tienen casi todos.
async function darPermisos(cliente, usuario, clave) {
    const existe = (await cliente.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [usuario])).rowCount > 0;
    // CREATE ROLE no admite parámetros; la clave es hexadecimal y la genera este archivo.
    if (clave) await cliente.query(`${existe ? 'ALTER' : 'CREATE'} ROLE ${usuario} LOGIN PASSWORD '${clave}'`);
    await cliente.query(`REVOKE ALL ON ALL TABLES IN SCHEMA public FROM ${usuario}`);
    await cliente.query(`REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM ${usuario}`);
    await cliente.query(`GRANT USAGE ON SCHEMA public TO ${usuario}`);
    for (const [tabla, permisos] of Object.entries(PERMISOS_APP)) await cliente.query(`GRANT ${permisos} ON ${tabla} TO ${usuario}`);
    for (const funcion of FUNCIONES_APP) await cliente.query(`GRANT EXECUTE ON FUNCTION ${funcion} TO ${usuario}`);
}

function conUsuario(url, usuario, clave) {
    const nueva = new URL(url);
    nueva.username = usuario;
    nueva.password = clave;
    return nueva;
}

// La dirección con «-pooler» es la misma, con ese añadido tras el nombre del servidor.
function conAgrupador(url) {
    const nueva = new URL(url);
    if (!nueva.hostname.includes('-pooler')) nueva.hostname = nueva.hostname.replace('.', '-pooler.');
    return nueva;
}

// Tablas, catálogo y usuario limitado. No crea ninguna cuenta: las de ejemplo tienen una contraseña pública.
async function prepararProduccion() {
    const env = fs.existsSync(ENV_PRODUCCION) ? dotenv.parse(fs.readFileSync(ENV_PRODUCCION)) : {};
    if (!env.DIRECT_URL) throw new Error('Falta DIRECT_URL en backend/.env.produccion.local.');
    const servidor = texto => new URL(texto).hostname.replace('-pooler', '');
    if (process.env.DIRECT_URL && servidor(env.DIRECT_URL) === servidor(process.env.DIRECT_URL)) {
        throw new Error('La dirección de producción es la misma que la de desarrollo. Copia la de la rama main de Neon.');
    }
    process.env.DIRECT_URL = env.DIRECT_URL.replace('-pooler', '');
    const url = direccion();
    const clave = env.DATABASE_URL ? null : randomBytes(32).toString('hex');

    await conectado(url, async cliente => {
        await migrar(cliente);
        await enTransaccion(cliente, async () => {
            await cliente.query(leerSql('catalogo.sql'));
            await adelantarContadores(cliente, CATALOGO);
            await darPermisos(cliente, USUARIO_APP, clave);
        });
        await mostrarRecuentos(cliente);
    });

    // Las claves se escriben en el archivo y nunca en la pantalla.
    const nuevas = [];
    if (clave) nuevas.push('DATABASE_URL=' + conAgrupador(conUsuario(url, USUARIO_APP, clave)).href);
    if (!env.JWTSECRETA) nuevas.push('JWTSECRETA=' + randomBytes(48).toString('base64url'));
    if (nuevas.length) fs.appendFileSync(ENV_PRODUCCION, '\n' + nuevas.join('\n') + '\n');

    const { DATABASE_URL } = dotenv.parse(fs.readFileSync(ENV_PRODUCCION));
    await conectado(new URL(DATABASE_URL), async cliente => {
        const { rows } = await cliente.query('SELECT current_user AS usuario, COUNT(*)::int AS productos FROM productos');
        console.log(`La app entrará como ${rows[0].usuario} y ve ${rows[0].productos} productos.`);
        const negado = await cliente.query('DELETE FROM productos WHERE FALSE').then(() => false, error => error.code === '42501');
        if (!negado) throw new Error('El usuario de la app puede borrar productos: revisa sus permisos antes de publicar.');
        console.log('Comprobado: no puede modificar el catálogo.');
    });
    console.log('Listo. DATABASE_URL y JWTSECRETA para Vercel están en backend/.env.produccion.local.');
}

async function probar() {
    const administrar = sql => conectado(direccion(), cliente => cliente.query(sql));
    const borrarBase = `DROP DATABASE IF EXISTS ${BASE_PRUEBAS} WITH (FORCE)`;
    const borrarUsuario = `DROP ROLE IF EXISTS ${USUARIO_PRUEBAS}`; // Después de la base, que es donde tiene permisos.
    await administrar(borrarBase);
    await administrar(borrarUsuario);
    await administrar(`CREATE DATABASE ${BASE_PRUEBAS}`);
    try {
        const url = direccion(BASE_PRUEBAS);
        await conectado(url, async cliente => { await migrar(cliente); await sembrar(cliente, 'clave-solo-para-pruebas'); await sembrar(cliente, 'clave-solo-para-pruebas'); });
        const clave = randomBytes(32).toString('hex');
        await conectado(url, cliente => darPermisos(cliente, USUARIO_PRUEBAS, clave));
        const ejecutar = (archivo, direccionBase) => spawnSync(process.execPath, ['--test', archivo],
            { cwd: path.join(raiz, 'backend'), stdio: 'inherit', env: { ...process.env, BD_PRUEBAS_URL: direccionBase.href } }).status ?? 1;
        process.exitCode = ejecutar('tests/api.test.js', url) || ejecutar('tests/usuario-limitado.test.js', conUsuario(url, USUARIO_PRUEBAS, clave));
    } finally { await administrar(borrarBase); await administrar(borrarUsuario); }
}

const acciones = {
    migrar: () => conectado(direccion(), migrar),
    semilla: () => conectado(direccion(), cliente => sembrar(cliente)),
    produccion: prepararProduccion,
    probar,
};
const accion = acciones[process.argv[2]];
if (!accion) { console.error('Uso: node scripts/base-datos.cjs migrar | semilla | produccion | probar'); process.exitCode = 1; }
else accion().catch(error => { console.error('No se ha podido completar: ' + error.message); process.exitCode = 1; });
