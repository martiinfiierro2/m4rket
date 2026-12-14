const { body } = require('express-validator');
const { crearRouter } = require('../../helpers/crear-router');
const { limitar } = require('../../middleware/limitar');
const { validarCampos } = require('../../middleware/validar-campos');
const { validarJWT } = require('../../middleware/validar-jwt');
const { obtenerListaCompra, crearListaCompra, borrarListaCompra, actualizarListaCompra } = require('../../controllers/listaCompra');

const CANTIDAD_MAXIMA = 999;
const router = crearRouter();

// El dueño sale siempre de la sesión; si el cliente envía idUsu, se ignora.
const validarLinea = [
    body('idProd', 'El producto no es válido').isInt({ min: 1 }).toInt(),
    body('fecha', 'La fecha no es válida').isISO8601(),
    body('cantidad', `La cantidad debe estar entre 1 y ${CANTIDAD_MAXIMA}`).isInt({ min: 1, max: CANTIDAD_MAXIMA }).toInt(),
    body('comprado', 'El estado de compra no es válido').optional({ values: 'null' }).isBoolean().toBoolean(),
    validarCampos,
];

router.get('/listacompra', validarJWT, obtenerListaCompra);
router.post('/listacompra', validarJWT, validarLinea, limitar('escritura'), crearListaCompra);
router.put('/listacompra/:id', validarJWT, validarLinea, limitar('escritura'), actualizarListaCompra);
router.delete('/listacompra/:id', validarJWT, limitar('escritura'), borrarListaCompra);

module.exports = router;
