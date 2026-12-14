const { errorInterno } = require('../helpers/errores');
const { DatosContadores} = require('../models/datosContadores');
const { Op, Sequelize } = require('sequelize');

// COUNT y AVG llegan como texto desde Postgres; se piden ya como número.
const total = expresion => Sequelize.cast(expresion, 'integer');
const recuento = [total(Sequelize.fn('COUNT', Sequelize.col('*'))), 'totalCount'];

async function obtenerDatosContadores(req, res) {
    const nombre = req.query.nombre;
    const inicio = req.query.inicio;
    const fin = req.query.fin;
    const idUsuario = String(req.uid); // «buscadousu» son siempre las búsquedas de quien pregunta.
    const eventos = ['buscado', 'activo', 'anadido', 'eliminado', 'comprado', 'localizado', 'qr', 'secciones'];
    const rankings = { masbuscado: 'buscado', masanadido: 'anadido', maseliminado: 'eliminado', mascomprado: 'comprado' };

    try {
        const filtroFecha = {};
        if (inicio) filtroFecha[Op.gte] = inicio;
        if (fin) {
            if (/^\d{4}-\d{2}-\d{2}$/.test(fin)) {
                const siguiente = new Date(fin + 'T00:00:00Z');
                siguiente.setUTCDate(siguiente.getUTCDate() + 1);
                filtroFecha[Op.lt] = siguiente;
            } else filtroFecha[Op.lte] = fin;
        }
        const where = (inicio || fin) ? { fecha: filtroFecha } : {};
        let datosContadores;
        const porProducto = rankings[nombre] || (nombre === 'buscadousu' ? 'buscado' : (!inicio && !fin && eventos.includes(nombre) ? nombre : null));
        if (porProducto) {
            where.nombre = porProducto;
            if (nombre === 'buscadousu') where.id_usuario = idUsuario;
            datosContadores = await DatosContadores.findAll({
                attributes: ['idProd', recuento],
                where,
                group: ['idProd'],
                order: [[Sequelize.literal('"totalCount"'), 'DESC'], ['idProd', 'ASC']],
                ...(nombre === 'buscadousu' ? { limit: 5 } : {})
            });
        } else if (eventos.includes(nombre)) {
            datosContadores = await DatosContadores.findAll({
                attributes: [[Sequelize.literal('DATE(fecha)'), 'fecha'], recuento],
                where: { ...where, nombre },
                group: [Sequelize.literal('DATE(fecha)')],
                order: [[Sequelize.literal('fecha'), 'ASC']]
            });
        } else if (nombre === 'mediatiempos') {
            datosContadores = await DatosContadores.findAll({
                attributes: ['id_usuario', [Sequelize.cast(Sequelize.fn('AVG', Sequelize.col('tiempo_uso')), 'double precision'), 'media_tiempo_uso']],
                where: { ...where, nombre: 'activo', tiempo_uso: { [Op.not]: null } },
                group: ['id_usuario']
            });
        } else if (nombre === 'usuariounico') {
            datosContadores = await DatosContadores.findAll({
                attributes: [[total(Sequelize.literal('COUNT(DISTINCT id_usuario)')), 'total_usuarios']],
                where: { ...where, nombre: 'activo' }
            });
        } else {
            return res.status(400).json({ ok: false, msg: 'Estadística no válida' });
        }
        return res.json({ ok: true, msg: 'getDatosContadores', datosContadores });
    } catch (error) {
        return errorInterno(res, error, 'Error obteniendo los datos');
    }
}

const crearDatosContadores = async(req, res) => {
    try{
        // Usuario y fecha los pone el servidor: si no, se podrían falsear las estadísticas.
        const { nombre, idProd, tiempo_uso } = req.body;
        const datosContador = await DatosContadores.create({
            nombre, idProd, id_usuario: String(req.uid), fecha: new Date(),
            tiempo_uso: tiempo_uso == null ? null : Math.round(tiempo_uso) // La columna guarda segundos enteros.
        });

        res.json({
            ok: true,
            msg: 'crearDatosContadores',
            datos: datosContador
        });

    }catch(error){
        return errorInterno(res, error, 'Error añadiendo datos a la estadística');
    }
}

const borrarDatosContadores= async(req, res) => {
    try{
        const id = req.params.id;
        const datosContador = await DatosContadores.findOne({ where: { id: id } });
        await datosContador.destroy();

        res.json({
            ok: true,
            msg: 'borrarDatosContador',
            datosContador: datosContador
        });
    }catch (error){
        return res.status(400).json({
            ok: false,
            msg: 'Error borrando los datos'
        });
    }
}

module.exports = { obtenerDatosContadores, crearDatosContadores, borrarDatosContadores };
