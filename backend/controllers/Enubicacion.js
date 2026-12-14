const { errorInterno } = require('../helpers/errores');
const { Op } = require('sequelize');
const { Enubicacion } = require('../models/Enubicacion');
const { Producto } = require('../models/productos');
const { Ubicacion } = require('../models/ubicaciones');

async function obtenerProductoUbicacion(req, res) {
    const id = req.query.id;
    const idUbi = req.query.idUbi;
    const idProd = req.query.idProd;

    //Paginación 
    const desde = Number(req.query.desde) || 0; //Si no dan nada o no dan un numero es 0
    const registropp = 10;

    try {
        let prodUbi, total;
        if (id) {
            prodUbi = await Enubicacion.findOne({ where: { id: id } });
            if (!prodUbi) {
                return res.json({
                    ok: false,
                    msg: 'El id de la relación producto-ubicación debe ser válido'
                });
            }
            res.json({
                ok: true,
                msg: 'getProductoUbicaciones',
                prodUbi: prodUbi,
                page: {
                    desde,
                    registropp,
                    total
                }
            });
        }
        else if(idUbi){
            prodUbi = await Enubicacion.findAll({ where: { idUbi: idUbi } });
            if (!prodUbi) {
                return res.json({
                    ok: false,
                    msg: 'El id ubicacion de la relación producto-ubicación debe ser válido'
                });
            }
            res.json({
                ok: true,
                msg: 'getProductoUbicaciones',
                prodUbi: prodUbi,
                page: {
                    desde,
                    registropp,
                    total
                }
            });
        }
        else if(idProd){
            prodUbi = await Enubicacion.findAll({ where: { idProd: idProd } });
            if (!prodUbi) {
                return res.json({
                    ok: false,
                    msg: 'El id producto de la relación producto-ubicación debe ser válido'
                });
            }
            const ubicaciones = prodUbi.map((ubicacion) => ubicacion.idUbi);
            res.json({
                ok: true,
                msg: 'getProductoUbicaciones',
                prodUbi: ubicaciones,
                page: {
                    desde,
                    registropp,
                    total
                }
            });
        }
        else {
            [prodUbi, total] = await Promise.all([
                Enubicacion.findAll({
                    order: [['id', 'ASC']],
                    offset: desde,
                    limit: registropp,
                }),
                Enubicacion.count()
            ]);
            res.json({
                ok: true,
                msg: 'getProductoUbicaciones',
                prodUbi: prodUbi,
                page: {
                    desde,
                    registropp,
                    total
                }
            });
        }
    } catch (error) {
        return errorInterno(res, error, 'Error obteniendo prducoto y sus ubicaciones');
    }
}

const fecha = value => value === undefined || value === null || value === '' ? null : value;
const datosRelacion = body => ({ idProd: Number(body.idProd), idUbi: Number(body.idUbi), fecha_ini: fecha(body.fecha_ini), fecha_fin: fecha(body.fecha_fin) });
const sequelize = Enubicacion.sequelize;
const errorRelacion = (res, e) => res.status(e.name === 'SequelizeUniqueConstraintError' ? 400 : 500).json({ ok: false, msg: e.name === 'SequelizeUniqueConstraintError' ? 'El producto ya tiene una ubicación asignada. Modifica la existente.' : 'No se pudo guardar la asignación.' });

async function validarRelacion(value, res, id, transaction) {
    if (!Number.isInteger(value.idProd) || value.idProd < 1 || !Number.isInteger(value.idUbi) || value.idUbi < 1) {
        res.status(400).json({ ok: false, msg: 'Selecciona un producto y una ubicación válidos.' }); return false;
    }
    if (value.fecha_ini && value.fecha_fin && new Date(value.fecha_fin) < new Date(value.fecha_ini)) {
        res.status(400).json({ ok: false, msg: 'La fecha de fin no puede ser anterior a la de inicio.' }); return false;
    }
    if (!await Producto.findByPk(value.idProd, { transaction, lock: transaction.LOCK.UPDATE })) { res.status(400).json({ ok: false, msg: 'El producto no existe.' }); return false; }
    if (!await Ubicacion.findByPk(value.idUbi, { transaction })) { res.status(400).json({ ok: false, msg: 'La ubicación no existe.' }); return false; }
    const where = { idProd: value.idProd };
    if (id) where.id = { [Op.ne]: id };
    if (await Enubicacion.findOne({ where, transaction, lock: transaction.LOCK.UPDATE })) { res.status(400).json({ ok: false, msg: 'El producto ya tiene una ubicación asignada. Modifica la existente.' }); return false; }
    return true;
}

const crearProductoUbicacion = async (req, res) => {
    try {
        const value = datosRelacion(req.body);
        const enubicacion = await sequelize.transaction(async transaction => {
            if (!await validarRelacion(value, res, null, transaction)) return null;
            return Enubicacion.create(value, { transaction });
        });
        if (!enubicacion) return;
        return res.json({ ok: true, msg: 'crearRelacionProdUbi', enubicacion });
    } catch (e) { return errorRelacion(res, e); }
};

const actualizarProductoUbicacion = async (req, res) => {
    try {
        const enubiModificar = await Enubicacion.findByPk(req.params.id);
        if (!enubiModificar) return res.status(404).json({ ok: false, msg: 'La asignación no existe.' });
        const value = datosRelacion(req.body);
        if (value.idProd !== Number(enubiModificar.idProd)) return res.status(400).json({ ok: false, msg: 'La asignación no pertenece a ese producto.' });
        const guardada = await sequelize.transaction(async transaction => {
            if (!await validarRelacion(value, res, req.params.id, transaction)) return false;
            await enubiModificar.update(value, { transaction });
            return true;
        });
        if (!guardada) return;
        return res.json({ ok: true, msg: 'actualizarProdUbi', nuevaEnubicacion: enubiModificar });
    } catch (e) { return errorRelacion(res, e); }
};

const borrarProductoUbicacion = async (req, res) => {
    try {
        const enubicacion = await Enubicacion.findByPk(req.params.id);
        if (!enubicacion) return res.status(404).json({ ok: false, msg: 'La asignación no existe.' });
        await enubicacion.destroy();
        return res.json({ ok: true, msg: 'borrarProdUbi', enubicacion });
    } catch { return res.status(500).json({ ok: false, msg: 'No se pudo retirar la asignación.' }); }
};

module.exports = { obtenerProductoUbicacion, crearProductoUbicacion, actualizarProductoUbicacion, borrarProductoUbicacion };
