const { param, query } = require('express-validator');
const { crearRouter } = require('../../helpers/crear-router');
const { validarCampos } = require('../../middleware/validar-campos');
const { validarJWT } = require('../../middleware/validar-jwt');
const { obtenerProducto, buscarProducto } = require('../../controllers/productos');

const router = crearRouter();

// «desde» negativo o con texto hacía fallar la consulta (500): se rechaza antes con 400.
router.get('/productos', [
    validarJWT,
    query('desde', 'La página no es válida').optional().isInt({ min: 0 }),
    validarCampos,
], obtenerProducto);

router.get('/productos/:datos', [
    validarJWT,
    param('datos', 'La búsqueda admite hasta 100 caracteres').isLength({ min: 1, max: 100 }),
    validarCampos,
], buscarProducto);

module.exports = router;
