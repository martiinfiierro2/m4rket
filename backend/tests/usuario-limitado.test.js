// La API pública con el usuario de Postgres que tendrá en producción. La ejecuta «npm run check:api».
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');

const urlPruebas = process.env.BD_PRUEBAS_URL;
if (!urlPruebas) throw new Error('Ejecuta «npm run check:api» desde la raíz.');
assert.match(new URL(urlPruebas).pathname, /prueba/i, 'El nombre de la base debe contener «prueba»');
process.env.JWTSECRETA = crypto.randomBytes(48).toString('hex');
process.env.DATABASE_URL = urlPruebas;

const app = require('../app/publica');
const sequelize = require('../database/conexionDB');
let servidor, url;

const pedir = async (metodo, ruta, token, body) => {
    const res = await fetch(url + ruta, { method: metodo, headers: { 'content-type': 'application/json', ...(token ? { 'x-token': token } : {}) }, body: body && JSON.stringify(body) });
    return { estado: res.status, datos: await res.json() };
};

before(async () => {
    servidor = await new Promise(listo => { const s = app.listen(0, '127.0.0.1', () => listo(s)); });
    url = `http://127.0.0.1:${servidor.address().port}/api`;
});
after(async () => { servidor.close(); await sequelize.close(); });

test('la app funciona entera con los permisos de producción', async () => {
    const email = `limitado-${crypto.randomUUID()}@m4rket.test`, pwd = 'Una-clave-larga-1';
    const alta = await pedir('POST', '/usuarios', null, { nombre: 'Prueba', apellido: 'Temporal', email, genero: 'Mujer', pwd });
    assert.equal(alta.estado, 200, JSON.stringify(alta.datos));
    const { token } = (await pedir('POST', '/login', null, { email, pwd })).datos;
    assert.equal((await pedir('GET', '/token', token)).estado, 200);

    const { productos } = (await pedir('GET', '/productos/platano', token)).datos;
    assert.equal(productos.length, 1);
    assert.equal((await pedir('GET', '/productos?id=' + productos[0].id, token)).estado, 200);
    assert.equal((await pedir('GET', '/productos?desde=0', token)).estado, 200);

    const linea = { idProd: productos[0].id, fecha: '2026-12-14', cantidad: 1, comprado: false };
    const creada = await pedir('POST', '/listacompra', token, linea);
    assert.equal(creada.estado, 200);
    const ruta = '/listacompra/' + creada.datos.listacompra.id;
    assert.equal((await pedir('PUT', ruta, token, { ...linea, comprado: true })).estado, 200);
    assert.equal((await pedir('GET', '/listacompra', token)).datos.listacompra.length, 1);
    assert.equal((await pedir('DELETE', ruta, token)).estado, 200);
    assert.equal((await pedir('POST', '/contadores', token, { nombre: 'buscado', idProd: productos[0].id })).estado, 200);
    assert.equal((await pedir('GET', '/contadores?nombre=buscadousu', token)).estado, 200);
});

test('la demo funciona y solo puede borrar demos caducadas', async () => {
    const demo = await pedir('POST', '/demo');
    assert.equal(demo.estado, 200, JSON.stringify(demo.datos));
    assert.ok((await pedir('GET', '/listacompra', demo.datos.token)).datos.listacompra.length > 0);
    const [[{ borradas }]] = await sequelize.query('SELECT borrar_demos_caducadas() AS borradas');
    assert.equal(borradas, 0, 'la demo recién creada no ha caducado');
    // La app ejecuta la función, pero no puede cambiar la caducidad para borrar otras cuentas.
    await assert.rejects(sequelize.query('UPDATE usuarios SET caduca = NOW()'), error => error.original?.code === '42501');
});

test('aunque se colara una consulta, Postgres no la permite', async () => {
    for (const sql of [
        "UPDATE usuarios SET rol = 'superAdmin'", 'DELETE FROM usuarios', 'UPDATE productos SET precio = 0', 'DELETE FROM productos',
        'INSERT INTO ubicaciones (referencia, posicion) VALUES (\'Z\', 1)', 'DELETE FROM datos_contadores', 'SELECT * FROM datos_tiempo',
        'SELECT * FROM migraciones', 'DROP TABLE lista_compra', 'TRUNCATE lista_compra', 'CREATE TABLE intrusa (id INT)', 'CREATE ROLE intruso',
    ]) {
        await assert.rejects(sequelize.query(sql), error => error.original?.code === '42501', sql);
    }
});
