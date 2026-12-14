// Crea las tablas y carga los datos de demostración en la base que indique DIRECT_URL.
//   npm run db:migrar     aplica las migraciones pendientes de database/migraciones
//   npm run db:semilla    añade los datos de ejemplo que falten
//   npm run check:api     prueba la API en una base temporal, que borra al terminar
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const raiz = path.resolve(__dirname, '..');
const modulo = nombre => require(path.join(raiz, 'backend/node_modules', nombre));
modulo('dotenv').config({ path: path.join(raiz, 'backend/.env.local'), quiet: true });
const { Client } = modulo('pg');
const bcrypt = modulo('bcryptjs');

const BASE_PRUEBAS = 'm4rket_pruebas';
const TABLAS = ['usuarios', 'productos', 'ubicaciones', 'tipo_promocion', 'promociones', 'en_ubicacion',
    'en_promocion', 'lista_compra', 'datos_contadores', 'datos_tiempo'];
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

async function sembrar(cliente, clavePersonal = process.env.SUPERADMIN_PASSWORD) {
    if ((clavePersonal || '').length < 16) throw new Error('SUPERADMIN_PASSWORD debe tener al menos 16 caracteres.');
    await enTransaccion(cliente, async () => {
        const pwd = await bcrypt.hash(clavePersonal, 10);
        for (const p of PERSONAL) {
            await cliente.query(`INSERT INTO usuarios (id, nombre, apellido, email, pwd, genero, rol)
                VALUES ($1, $2, 'Demo', $3, $4, $5, $6) ON CONFLICT DO NOTHING`, [p.id, p.nombre, p.email, pwd, p.genero, p.rol]);
        }
        await cliente.query(fs.readFileSync(path.join(raiz, 'database/semilla.sql'), 'utf8'));
        // Los datos traen su propio id: hay que adelantar el contador para que las altas nuevas no choquen.
        for (const tabla of TABLAS) {
            await cliente.query(`SELECT setval(pg_get_serial_sequence('${tabla}', 'id'), (SELECT COALESCE(MAX(id), 1) FROM ${tabla}))`);
        }
    });
    for (const tabla of TABLAS) {
        const { rows } = await cliente.query(`SELECT COUNT(*) AS total FROM ${tabla}`);
        console.log(`  ${tabla}: ${rows[0].total}`);
    }
}

async function probar() {
    const administrar = sql => conectado(direccion(), cliente => cliente.query(sql));
    const borrar = `DROP DATABASE IF EXISTS ${BASE_PRUEBAS} WITH (FORCE)`;
    await administrar(borrar);
    await administrar(`CREATE DATABASE ${BASE_PRUEBAS}`);
    try {
        const url = direccion(BASE_PRUEBAS);
        await conectado(url, async cliente => { await migrar(cliente); await sembrar(cliente, 'clave-solo-para-pruebas'); await sembrar(cliente, 'clave-solo-para-pruebas'); });
        const { status } = spawnSync(process.execPath, ['--test', 'tests/api.test.js'],
            { cwd: path.join(raiz, 'backend'), stdio: 'inherit', env: { ...process.env, BD_PRUEBAS_URL: url.href } });
        process.exitCode = status ?? 1;
    } finally { await administrar(borrar); }
}

const acciones = {
    migrar: () => conectado(direccion(), migrar),
    semilla: () => conectado(direccion(), cliente => sembrar(cliente)),
    probar,
};
const accion = acciones[process.argv[2]];
if (!accion) { console.error('Uso: node scripts/base-datos.cjs migrar | semilla | probar'); process.exitCode = 1; }
else accion().catch(error => { console.error('No se ha podido completar: ' + error.message); process.exitCode = 1; });
