const { Router } = require('express');

const CAMPOS_ID = ['id', 'idProd', 'idUbi'];
const esId = valor => typeof valor === 'string' && /^\d{1,9}$/.test(valor);
const rechazar = res => res.status(400).json({ ok: false, msg: 'Identificador no válido' });

// Router que solo deja pasar identificadores enteros, tanto en la ruta (:id) como en la consulta (?id=).
function crearRouter() {
    const router = Router();
    router.use((req, res, next) => {
        const incorrecto = CAMPOS_ID.some(campo => req.query[campo] !== undefined && !esId(req.query[campo]));
        return incorrecto ? rechazar(res) : next();
    });
    router.param('id', (req, res, next, id) => esId(id) ? next() : rechazar(res));
    return router;
}

module.exports = { crearRouter };
