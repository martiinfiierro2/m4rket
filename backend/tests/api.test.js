// Permisos, búsqueda y estadísticas de las dos API.
// «npm run check:api», desde la raíz, crea una base temporal, ejecuta esto y la borra.
// Sin BD_PRUEBAS_URL solo se prueba lo que no necesita datos.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

process.env.JWTSECRETA = crypto.randomBytes(48).toString('hex');
const urlPruebas = process.env.BD_PRUEBAS_URL;
if (urlPruebas) assert.match(new URL(urlPruebas).pathname, /prueba/i, 'El nombre de la base debe contener «prueba»');
// Sin base de pruebas, una dirección inexistente: así nunca se toca la de trabajo.
process.env.DATABASE_URL = urlPruebas || 'postgresql://nadie:nada@127.0.0.1:1/sin_base';
const conBase = { skip: urlPruebas ? false : 'Falta BD_PRUEBAS_URL' };

const { generarJWT } = require('../helpers/jwt');
const apps = { publica: require('../app/publica'), completa: require('../app/completa') };
const sequelize = require('../database/conexionDB');
const { Usuario } = require('../models/usuarios');
const { Listacompra } = require('../models/listaCompra');
const { DatosContadores } = require('../models/datosContadores');
const urls = {}, servidores = [], tokens = {};

const RUTAS_ADMIN = [
    ['GET', '/usuarios'], ['PUT', '/usuarios/1'], ['DELETE', '/usuarios/1'], ['POST', '/admin/usuarios'],
    ['GET', '/allproductos'], ['POST', '/productos'], ['PUT', '/productos/1'], ['DELETE', '/productos/1'],
    ...['ubicaciones', 'enubicacion', 'tipopromo', 'promociones', 'enpromocion'].flatMap(r =>
        [['GET', '/' + r], ['POST', '/' + r], ['PUT', `/${r}/1`], ['DELETE', `/${r}/1`]]),
    ['GET', '/todasUbicaciones'], ['GET', '/estadisticas'], ['GET', '/contadores?nombre=buscado'], ['DELETE', '/contadores/1'],
    ['GET', '/tiempos'], ['POST', '/tiempos'], ['DELETE', '/tiempos/1'], ['POST', '/uploads/fotoproducto/1'],
];

async function pedir(api, metodo, ruta, { token, body } = {}) {
    const res = await fetch(urls[api] + ruta, {
        method: metodo,
        headers: { ...(token ? { 'x-token': token } : {}), ...(body ? { 'content-type': 'application/json' } : {}) },
        body: body ? JSON.stringify(body) : undefined,
    });
    const texto = await res.text();
    let datos; try { datos = JSON.parse(texto); } catch { datos = null; }
    return { estado: res.status, datos, texto, cabeceras: res.headers };
}

const persona = (email, extra = {}) => ({ nombre: 'Prueba', apellido: 'Temporal', email, genero: 'Mujer', pwd: 'Una-clave-larga-1', ...extra });

before(async () => {
    for (const [nombre, app] of Object.entries(apps)) {
        const servidor = await new Promise(listo => { const s = app.listen(0, '127.0.0.1', () => listo(s)); });
        servidores.push(servidor);
        urls[nombre] = `http://127.0.0.1:${servidor.address().port}/api`;
    }
    tokens.usuario = await generarJWT(1, 'usuario');
    tokens.admin = await generarJWT(2, 'admin');
    tokens.superAdmin = await generarJWT(3, 'superAdmin');
});
after(async () => { servidores.forEach(s => s.close()); await sequelize.close(); });

test('la API pública no tiene ninguna ruta de administración, ni para un superAdmin', async () => {
    for (const [metodo, ruta] of RUTAS_ADMIN) {
        const { estado } = await pedir('publica', metodo, ruta, { token: tokens.superAdmin });
        assert.equal(estado, 404, `${metodo} ${ruta}`);
    }
});

test('la API completa rechaza la administración sin sesión (401) y con rol usuario (403)', async () => {
    for (const [metodo, ruta] of RUTAS_ADMIN) {
        assert.equal((await pedir('completa', metodo, ruta)).estado, 401, `${metodo} ${ruta} sin sesión`);
        assert.equal((await pedir('completa', metodo, ruta, { token: tokens.usuario })).estado, 403, `${metodo} ${ruta} con usuario`);
    }
});

test('solo un superAdmin gestiona cuentas', async () => {
    for (const [metodo, ruta] of [['GET', '/usuarios'], ['GET', '/usuarios?id=1'], ['PUT', '/usuarios/1'], ['DELETE', '/usuarios/1'], ['POST', '/admin/usuarios']]) {
        assert.equal((await pedir('completa', metodo, ruta, { token: tokens.admin })).estado, 403, `${metodo} ${ruta}`);
    }
});

test('rechaza tokens ajenos, sin firma o enviados en la URL', async () => {
    const jwt = require('jsonwebtoken');
    const falsos = [jwt.sign({ uid: 1, rol: 'superAdmin' }, 'otra-clave'), jwt.sign({ uid: 1, rol: 'superAdmin' }, '', { algorithm: 'none' })];
    for (const token of falsos) assert.equal((await pedir('publica', 'GET', '/listacompra', { token })).estado, 401);
    assert.equal((await pedir('publica', 'GET', '/listacompra?token=' + tokens.usuario)).estado, 401);
});

test('valida la entrada y no devuelve lo recibido ni detalles internos', async () => {
    const casos = [
        ['POST', '/login', { email: { a: 1 }, pwd: 'x' }],
        ['POST', '/usuarios', persona('sin-arroba')],
        ['POST', '/usuarios', persona('a@b.es', { pwd: 'corta' })],
        ['POST', '/usuarios', persona('a@b.es', { genero: 'x' })],
        ['POST', '/listacompra', { idProd: 1, fecha: '2026-01-01', cantidad: -5 }],
        ['POST', '/contadores', { nombre: 'inventado' }],
        ['GET', '/productos?id=abc'], ['DELETE', '/listacompra/abc'],
    ];
    for (const [metodo, ruta, body] of casos) {
        const r = await pedir('publica', metodo, ruta, { token: tokens.usuario, body });
        assert.equal(r.estado, 400, `${metodo} ${ruta}`);
        assert.ok(r.datos.msg);
        assert.doesNotMatch(r.texto, /corta|sql|stack/i);
    }
});

test('envía cabeceras de seguridad y no abre CORS', async () => {
    const { cabeceras } = await pedir('publica', 'GET', '/nada');
    assert.equal(cabeceras.get('x-powered-by'), null);
    assert.equal(cabeceras.get('x-content-type-options'), 'nosniff');
    assert.equal(cabeceras.get('access-control-allow-origin'), null);
});

test('las fotos son públicas y no permiten salir de su carpeta', async () => {
    assert.equal((await pedir('publica', 'GET', '/uploads/fotoproducto/no-imagen.png')).estado, 200);
    assert.equal((await pedir('publica', 'GET', '/uploads/fotoproducto/..%5C..%5Cbackend%5C.env.local')).estado, 400);
    assert.equal((await pedir('publica', 'GET', '/uploads/fotoproducto/..%2F..%2Fbackend%2F.env.local')).estado, 400);
});

test('el registro crea siempre una cuenta de usuario', conBase, async () => {
    for (const api of ['publica', 'completa']) {
        const email = `Prueba-${crypto.randomUUID()}@m4rket.test`;
        const r = await pedir(api, 'POST', '/usuarios', { body: persona(email, { rol: 'superAdmin', id: 999999 }) });
        assert.equal(r.estado, 200, r.texto);
        assert.equal(r.datos.usuario.rol, 'usuario');
        assert.notEqual(r.datos.usuario.id, 999999);
        assert.doesNotMatch(r.texto, /pwd|\$2[aby]\$/);
        const guardado = await Usuario.findByPk(r.datos.usuario.id);
        assert.equal(guardado.rol, 'usuario');
        assert.equal((await pedir(api, 'POST', '/usuarios', { body: persona(email) })).estado, 400, 'correo repetido');

        const sesion = await pedir(api, 'POST', '/login', { body: { email, pwd: 'Una-clave-larga-1' } });
        assert.equal(sesion.datos.rol, 'usuario');
        assert.equal((await pedir(api, 'POST', '/login', { body: { email, pwd: 'otra' } })).estado, 400);
        assert.equal((await pedir(api, 'GET', '/token', { token: sesion.datos.token })).estado, 200);
        await guardado.destroy();
        assert.equal((await pedir(api, 'GET', '/token', { token: sesion.datos.token })).estado, 401, 'cuenta borrada');
    }
});

test('cada persona solo ve y cambia su lista', conBase, async () => {
    const linea = { idProd: (await require('../models/productos').Producto.findOne()).id, fecha: '2026-12-12', cantidad: 2, comprado: false };
    const ajena = await Listacompra.create({ ...linea, idUsu: 4 });
    const token = tokens.usuario;
    try {
        for (const ruta of ['/listacompra', '/listacompra?id=4']) {
            const { datos } = await pedir('publica', 'GET', ruta, { token });
            assert.ok(datos.listacompra.every(l => l.idUsu === 1), ruta);
        }
        assert.equal((await pedir('publica', 'PUT', '/listacompra/' + ajena.id, { token, body: { ...linea, cantidad: 9 } })).estado, 404);
        assert.equal((await pedir('publica', 'DELETE', '/listacompra/' + ajena.id, { token })).estado, 404);
        assert.equal((await ajena.reload()).cantidad, 2);

        const creada = await pedir('publica', 'POST', '/listacompra', { token, body: { ...linea, idUsu: 4 } });
        assert.equal(creada.datos.listacompra.idUsu, 1, 'ignora el dueño enviado');
        const ruta = '/listacompra/' + creada.datos.listacompra.id;
        const cambiada = await pedir('publica', 'PUT', ruta, { token, body: { ...linea, idUsu: 4, cantidad: 3, comprado: true } });
        assert.deepEqual([cambiada.datos.listacompra.idUsu, cambiada.datos.listacompra.cantidad], [1, 3]);
        assert.equal((await pedir('publica', 'DELETE', ruta, { token })).estado, 200);
    } finally { await ajena.destroy(); }
});

test('los eventos quedan a nombre de quien los envía', conBase, async () => {
    const r = await pedir('publica', 'POST', '/contadores', { token: tokens.usuario, body: { nombre: 'buscado', idProd: 1, id_usuario: '4', fecha: '2001-01-01', tiempo_uso: 0 } });
    assert.equal(r.estado, 200, r.texto);
    assert.equal(r.datos.datos.id_usuario, '1');
    assert.equal(new Date(r.datos.datos.fecha).getFullYear(), new Date().getFullYear());
    await DatosContadores.destroy({ where: { id: r.datos.datos.id } });
    assert.equal((await pedir('publica', 'GET', '/contadores?nombre=buscadousu&idUsu=4', { token: tokens.usuario })).estado, 200);
});

test('la administración sigue funcionando para el personal', conBase, async () => {
    const admin = { token: tokens.admin }, jefe = { token: tokens.superAdmin };
    for (const ruta of ['/allproductos', '/ubicaciones', '/todasUbicaciones', '/enubicacion', '/tipopromo', '/promociones', '/enpromocion',
        '/contadores?nombre=masbuscado', '/tiempos?nombre=compra', '/estadisticas?inicio=2026-01-01&fin=2026-12-12', '/usuarios?id=2']) {
        const r = await pedir('completa', 'GET', ruta, admin);
        assert.equal(r.estado, 200, ruta + ' ' + r.texto.slice(0, 200));
    }
    assert.equal((await pedir('completa', 'GET', '/dataset/productos')).estado, 200);
    const usuarios = await pedir('completa', 'GET', '/usuarios', jefe);
    assert.equal(usuarios.estado, 200);
    assert.doesNotMatch(usuarios.texto, /pwd/);

    const body = { nombre: 'Temporal', marca: 'Prueba', categoria: 'Pruebas', stock: 5, precio: '1.5', grasas: '', sal: null, foto: '../../backend/index.js' };
    const creado = await pedir('completa', 'POST', '/productos', { ...admin, body });
    assert.equal(creado.estado, 200, creado.texto);
    assert.equal(creado.datos.producto.foto, 'no-imagen.png');
    const ruta = '/productos/' + creado.datos.producto.id;
    const editado = await pedir('completa', 'PUT', ruta, { ...admin, body: { ...body, stock: 7 } });
    assert.deepEqual([editado.datos.producto.stock, editado.datos.producto.foto], [7, 'no-imagen.png']);
    assert.equal((await pedir('completa', 'DELETE', ruta, admin)).estado, 200);

    const alta = await pedir('completa', 'POST', '/admin/usuarios', { ...jefe, body: persona(`admin-${crypto.randomUUID()}@m4rket.test`, { rol: 'admin' }) });
    assert.equal(alta.datos.usuario.rol, 'admin');
    assert.equal((await pedir('completa', 'DELETE', '/usuarios/' + alta.datos.usuario.id, jefe)).estado, 200);
});

test('la búsqueda no distingue mayúsculas ni tildes, y trata % y _ como texto', conBase, async () => {
    const buscar = async texto => (await pedir('publica', 'GET', '/productos/' + encodeURIComponent(texto), { token: tokens.usuario })).datos.productos.map(p => p.nombre);
    const referencia = await buscar('jabón');
    assert.ok(referencia.length > 0);
    for (const variante of ['jabon', 'JABÓN', 'Jabon']) assert.deepEqual(await buscar(variante), referencia, variante);
    assert.ok((await buscar('manzana')).includes('Manzana roja 1 kg'));
    assert.deepEqual(await buscar('%'), ['Chocolate negro 85 % 100 g']);
    assert.deepEqual(await buscar('_'), []);
    assert.deepEqual(await buscar("' OR 1=1 --"), []);
    assert.equal((await pedir('completa', 'GET', '/promociones?q=CAMPANA', { token: tokens.admin })).datos.promociones.length, 1);
});

test('ordena y pagina sin repetir ni saltarse productos', conBase, async () => {
    const vistos = [];
    for (let desde = 0; desde < 164; desde += 4) {
        vistos.push(...(await pedir('publica', 'GET', '/productos?desde=' + desde, { token: tokens.usuario })).datos.productos.map(p => p.id));
    }
    assert.equal(new Set(vistos).size, 164);
    const precios = (await pedir('publica', 'GET', '/productos/precioDESC', { token: tokens.usuario })).datos.productos.map(p => p.precio);
    assert.ok(precios.every((p, i) => typeof p === 'number' && (i === 0 || p <= precios[i - 1])));
});

test('las estadísticas cuadran con los eventos guardados', conBase, async () => {
    const dia = n => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
    const { datos } = await pedir('completa', 'GET', `/estadisticas?inicio=${dia(29)}&fin=${dia(0)}`, { token: tokens.admin });
    const { panel } = datos;
    const filas = (await DatosContadores.findAll({ raw: true })).filter(f => f.fecha >= new Date(dia(29)));
    const contar = nombre => filas.filter(f => f.nombre === nombre).length;
    for (const nombre of ['buscado', 'anadido', 'eliminado', 'comprado', 'activo']) {
        assert.ok(contar(nombre) > 0, 'la semilla incluye ' + nombre);
        assert.equal(panel.indicadores[nombre].actual, contar(nombre), nombre);
        assert.equal(panel.diario.reduce((suma, d) => suma + d[nombre], 0), contar(nombre), nombre + ' por día');
    }
    const uso = filas.filter(f => f.nombre === 'activo' && f.tiempo_uso !== null);
    assert.equal(panel.uso.actual.segundosTotales, uso.reduce((suma, f) => suma + f.tiempo_uso, 0));
    assert.equal(panel.uso.actual.usuarioDias, new Set(uso.map(f => f.id_usuario + f.fecha.toISOString().slice(0, 10))).size);
    assert.equal(panel.usuarios.actual, new Set(filas.map(f => f.id_usuario)).size);
    assert.equal(panel.zonas.consultasConUbicacion, contar('buscado') + contar('localizado'));

    const ranking = (await pedir('completa', 'GET', '/contadores?nombre=masbuscado', { token: tokens.admin })).datos.datosContadores;
    assert.ok(ranking.every((f, i) => Number.isInteger(f.totalCount) && (i === 0 || f.totalCount <= ranking[i - 1].totalCount)));
    for (const nombre of ['buscado&inicio=' + dia(29) + '&fin=' + dia(0), 'mediatiempos', 'usuariounico']) {
        assert.ok((await pedir('completa', 'GET', '/contadores?nombre=' + nombre, { token: tokens.admin })).datos.datosContadores.length, nombre);
    }
});

test('el correo es único aunque cambien las mayúsculas, y el personal no usa la clave pública', conBase, async () => {
    assert.equal((await pedir('publica', 'POST', '/usuarios', { body: persona('USUARIO@M4RKET.TEST') })).estado, 400);
    const entrar = email => pedir('publica', 'POST', '/login', { body: { email, pwd: 'M4rketDemo!2026' } });
    assert.equal((await entrar('Usuario@m4rket.test')).estado, 200);
    for (const email of ['admin@m4rket.test', 'superadmin@m4rket.test']) assert.equal((await entrar(email)).estado, 400, email);
});

test('limita los intentos de acceso, los registros y las escrituras', conBase, async () => {
    const { LIMITES } = require('../config/limites');
    const vaciar = () => sequelize.query('DELETE FROM limites_uso');
    const entrar = (email, cabeceras = {}) => fetch(urls.publica + '/login', {
        method: 'POST', headers: { 'content-type': 'application/json', ...cabeceras }, body: JSON.stringify({ email, pwd: 'no-es-esta' }),
    });
    await vaciar();
    try {
        // A la vez: ninguna se queda sin contar. Cambiar la IP en la cabecera o el correo no evita el límite.
        const maximo = LIMITES.acceso[0].maximo;
        const estados = (await Promise.all(Array.from({ length: maximo + 5 }, (_, i) =>
            entrar(`nadie${i}@m4rket.test`, { 'x-real-ip': '10.0.0.' + i, 'x-forwarded-for': '10.0.0.' + i })))).map(r => r.status);
        assert.equal(estados.filter(e => e === 400).length, maximo);
        assert.equal(estados.filter(e => e === 429).length, 5);
        const bloqueado = await entrar('usuario@m4rket.test');
        assert.ok(Number(bloqueado.headers.get('retry-after')) > 0);
        assert.match((await bloqueado.json()).msg, /Vuelve a probar en \d+ minutos/);

        const [guardado] = await sequelize.query('SELECT clave FROM limites_uso');
        assert.ok(guardado.length > 0 && guardado.every(f => /^acceso:(ip|correo):\d+:[0-9a-f]{32}$/.test(f.clave)), 'sin IP ni correos legibles');

        await sequelize.query("UPDATE limites_uso SET caduca = NOW() - INTERVAL '1 second'");
        assert.equal((await entrar('usuario@m4rket.test')).status, 400, 'al caducar se puede volver a probar');

        // Agota cada regla sin repetir cientos de peticiones.
        const agotar = async regla => { await sequelize.query('UPDATE limites_uso SET cuenta = 100000 WHERE clave LIKE :regla', { replacements: { regla: regla + ':%' } }); };
        const email = () => `limite-${crypto.randomUUID()}@m4rket.test`;
        const alta = await pedir('publica', 'POST', '/usuarios', { body: persona(email()) });
        assert.equal(alta.estado, 200);
        await agotar('registro');
        assert.equal((await pedir('publica', 'POST', '/usuarios', { body: persona(email()) })).estado, 429);
        await Usuario.destroy({ where: { id: alta.datos.usuario.id } });

        const evento = token => pedir('publica', 'POST', '/contadores', { token, body: { nombre: 'buscado', idProd: 1 } });
        const primero = await evento(tokens.usuario);
        await agotar('escritura');
        assert.equal((await evento(tokens.usuario)).estado, 429);
        assert.equal((await pedir('publica', 'DELETE', '/listacompra/999999', { token: tokens.usuario })).estado, 429);
        assert.equal((await pedir('publica', 'GET', '/listacompra', { token: tokens.usuario })).estado, 200, 'leer no se limita');
        const otra = await evento(tokens.admin);
        assert.equal(otra.estado, 200, 'el límite es de cada cuenta');
        await DatosContadores.destroy({ where: { id: [primero.datos.datos.id, otra.datos.datos.id] } });
    } finally { await vaciar(); }
});
