const { errorInterno } = require('../helpers/errores');
const { Listacompra } = require('../models/listaCompra');
const { Producto } = require('../models/productos');

// Todas las consultas filtran por req.uid: una línea ajena se comporta igual que una inexistente.
const lineaPropia = req => Listacompra.findOne({ where: { id: req.params.id, idUsu: req.uid } });
const noExiste = res => res.status(404).json({ ok: false, msg: 'La línea no existe en tu lista' });
const productoNoValido = res => res.status(400).json({ ok: false, msg: 'No existe este producto' });

const datosLinea = req => ({
    idUsu: req.uid,
    idProd: req.body.idProd,
    fecha: req.body.fecha,
    cantidad: req.body.cantidad,
    comprado: req.body.comprado ?? false,
});

async function obtenerListaCompra(req, res) {
    try {
        const listacompra = await Listacompra.findAll({ where: { idUsu: req.uid }, order: [['id', 'ASC']] });
        return res.json({ ok: true, msg: 'getListaCompraes', listacompra });
    } catch (error) {
        return errorInterno(res, error, 'Error obteniendo la lista de la compra');
    }
}

async function crearListaCompra(req, res) {
    try {
        if (!await Producto.findByPk(req.body.idProd)) return productoNoValido(res);
        const listacompra = await Listacompra.create(datosLinea(req));
        return res.json({ ok: true, msg: 'crearListaCompra', listacompra });
    } catch (error) {
        return errorInterno(res, error, 'Error creando la lista de la compra');
    }
}

async function actualizarListaCompra(req, res) {
    try {
        const linea = await lineaPropia(req);
        if (!linea) return noExiste(res);
        if (!await Producto.findByPk(req.body.idProd)) return productoNoValido(res);
        await linea.update(datosLinea(req));
        return res.json({ ok: true, msg: 'actualizarListaCompra', listacompra: linea });
    } catch (error) {
        return errorInterno(res, error, 'Error actualizando la lista de la compra');
    }
}

async function borrarListaCompra(req, res) {
    try {
        const linea = await lineaPropia(req);
        if (!linea) return noExiste(res);
        await linea.destroy();
        return res.json({ ok: true, msg: 'borrarListaCompra', listacompra: linea });
    } catch (error) {
        return errorInterno(res, error, 'Error borrando la lista de la compra');
    }
}

module.exports = { obtenerListaCompra, crearListaCompra, actualizarListaCompra, borrarListaCompra };
