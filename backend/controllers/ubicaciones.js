const { Op } = require('sequelize');
const { Ubicacion } = require('../models/ubicaciones');
const { Producto } = require('../models/productos');

const incluirProductos = [{ model: Producto, attributes: ['id', 'nombre'], through: { attributes: ['id'] } }];
const orden = [['referencia', 'ASC'], ['posicion', 'ASC'], ['id', 'ASC']];
const datos = body => ({ referencia: String(body.referencia || '').trim().toUpperCase(), posicion: Number(body.posicion) });
const validos = value => value.referencia.length > 0 && value.referencia.length <= 255 && Number.isInteger(value.posicion) && value.posicion >= 0;
const error = (res, e, mensaje) => res.status(e.name === 'SequelizeUniqueConstraintError' ? 400 : 500).json({ ok: false, msg: e.name === 'SequelizeUniqueConstraintError' ? 'Ya existe esa referencia y posición.' : mensaje });

async function obtenerUbicacion(req, res) {
    const desde = Math.max(0, Number.parseInt(req.query.desde, 10) || 0), registropp = 10;
    try {
        if (req.query.id) {
            const ubicaciones = await Ubicacion.findByPk(req.query.id, { include: incluirProductos });
            if (!ubicaciones) return res.status(404).json({ ok: false, msg: 'La ubicación no existe.' });
            return res.json({ ok: true, msg: 'getUbicaciones', ubicaciones, page: { desde, registropp, total: 1 } });
        }
        let where = {};
        if (req.query.referencia !== undefined && req.query.posicion !== undefined) {
            const ubicaciones = await Ubicacion.findOne({ where: datos(req.query), include: incluirProductos });
            return res.json({ ok: !!ubicaciones, msg: ubicaciones ? 'getUbicaciones' : 'La referencia y posición no existen.', ubicaciones, page: { desde, registropp, total: ubicaciones ? 1 : 0 } });
        }
        const q = String(req.query.q || '').trim().slice(0, 100).toUpperCase();
        if (q) {
            const exacta = /^([A-Z]+)\s*-?\s*(\d+)$/.exec(q);
            where = exacta ? { referencia: exacta[1], posicion: Number(exacta[2]) } : { referencia: { [Op.like]: '%' + q.replace(/[\\%_]/g, '\\$&') + '%' } };
        }
        const [ubicaciones, total] = await Promise.all([
            Ubicacion.findAll({ where, offset: desde, limit: registropp, order: orden, include: incluirProductos }),
            Ubicacion.count({ where })
        ]);
        return res.json({ ok: true, msg: 'getUbicaciones', ubicaciones, page: { desde, registropp, total } });
    } catch (e) { return error(res, e, 'No se pudieron cargar las ubicaciones.'); }
}

async function obtenerTodasUbicaciones(req, res) {
    try {
        const ubicaciones = await Ubicacion.findAll({ order: orden });
        return res.json({ ok: true, msg: 'getTodasUbicaciones', ubicaciones });
    } catch (e) { return error(res, e, 'No se pudo cargar el selector de ubicaciones.'); }
}

async function crearUbicacion(req, res) {
    const value = datos(req.body);
    if (!validos(value)) return res.status(400).json({ ok: false, msg: 'Indica una referencia y una posición entera igual o mayor que cero.' });
    try {
        if (await Ubicacion.findOne({ where: value })) return res.status(400).json({ ok: false, msg: 'Ya existe esa referencia y posición.' });
        const ubicacion = await Ubicacion.create(value);
        return res.json({ ok: true, msg: 'crearUbicaciones', ubicacion });
    } catch (e) { return error(res, e, 'No se pudo crear la ubicación.'); }
}

async function actualizarUbicacion(req, res) {
    const value = datos(req.body);
    if (!validos(value)) return res.status(400).json({ ok: false, msg: 'Indica una referencia y una posición entera igual o mayor que cero.' });
    try {
        const ubicacion = await Ubicacion.findByPk(req.params.id);
        if (!ubicacion) return res.status(404).json({ ok: false, msg: 'La ubicación no existe.' });
        if (await Ubicacion.findOne({ where: { ...value, id: { [Op.ne]: req.params.id } } })) return res.status(400).json({ ok: false, msg: 'Ya existe esa referencia y posición.' });
        await ubicacion.update(value);
        return res.json({ ok: true, msg: 'actualizarUbicacion', ubicacion });
    } catch (e) { return error(res, e, 'No se pudo guardar la ubicación.'); }
}

async function borrarUbicacion(req, res) {
    try {
        const ubicacion = await Ubicacion.findByPk(req.params.id);
        if (!ubicacion) return res.status(404).json({ ok: false, msg: 'La ubicación no existe.' });
        await ubicacion.destroy();
        return res.json({ ok: true, msg: 'borrarUbicacion', ubicacion });
    } catch (e) { return error(res, e, 'No se pudo borrar la ubicación.'); }
}

module.exports = { obtenerUbicacion, obtenerTodasUbicaciones, crearUbicacion, actualizarUbicacion, borrarUbicacion };
