const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const sequelize = require('../database/conexionDB');
const { DEMO } = require('../config/demo');
const { errorInterno } = require('../helpers/errores');
const { generarJWT } = require('../helpers/jwt');
const { Usuario } = require('../models/usuarios');
const { Listacompra } = require('../models/listaCompra');
const { Producto } = require('../models/productos');

// Borrar al crear evita depender de una tarea programada. Si falla, la demo se crea igual: se borrará en la siguiente.
async function borrarCaducadas() {
    try { await sequelize.query('SELECT borrar_demos_caducadas()'); }
    catch (error) { console.error('No se han podido borrar las demos caducadas:', error.message); }
}

// Cuenta propia para esta visita, sin correo real ni contraseña conocida: solo se entra con el token que se devuelve.
const crearDemo = async (req, res) => {
    try {
        await borrarCaducadas();
        const productos = await Producto.findAll({ where: { nombre: DEMO.lista.map(linea => linea.producto) }, attributes: ['id', 'nombre'] });
        const idPorNombre = new Map(productos.map(p => [p.nombre, p.id]));
        const caduca = new Date(Date.now() + DEMO.duracion * 1000);

        const usuario = await sequelize.transaction(async transaction => {
            const nuevo = await Usuario.create({
                nombre: DEMO.nombre,
                apellido: DEMO.apellido,
                email: `demo-${crypto.randomUUID()}@demo.invalid`, // .invalid es un dominio reservado: nunca recibe correo.
                pwd: await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10),
                genero: DEMO.genero,
                rol: 'usuario',
                caduca,
            }, { transaction });
            const lineas = DEMO.lista.filter(linea => idPorNombre.has(linea.producto)).map(linea => ({
                idUsu: nuevo.id, idProd: idPorNombre.get(linea.producto), fecha: new Date(), cantidad: linea.cantidad, comprado: Boolean(linea.comprado),
            }));
            await Listacompra.bulkCreate(lineas, { transaction });
            return nuevo;
        });

        return res.json({ ok: true, msg: 'demo', token: await generarJWT(usuario.id, 'usuario', DEMO.duracion), idUsuario: usuario.id, caduca });
    } catch (error) {
        return errorInterno(res, error, 'No se ha podido preparar la demo');
    }
};

module.exports = { crearDemo };
