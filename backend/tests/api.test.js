// Permisos de las dos API. Necesita una base desechable: se niega a usar la de trabajo.
// Uso: BD_PRUEBAS=<base con database/m4rket_local.sql importado> npm test
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

process.env.JWTSECRETA = crypto.randomBytes(48).toString('hex');
if (process.env.BD_PRUEBAS) {
    assert.match(process.env.BD_PRUEBAS, /prueba/i, "El nombre de la base desechable debe contener «prueba»");
    process.env.BD = process.env.BD_PRUEBAS;
}
const conBase = { skip: process.env.BD_PRUEBAS ? false : 'Falta BD_PRUEBAS' };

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
