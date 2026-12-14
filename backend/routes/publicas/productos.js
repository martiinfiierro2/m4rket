const { param } = require('express-validator');
const { crearRouter } = require('../../helpers/crear-router');
const { validarCampos } = require('../../middleware/validar-campos');
const { validarJWT } = require('../../middleware/validar-jwt');
const { obtenerProducto, buscarProducto } = require('../../controllers/productos');

const router = crearRouter();

router.get('/productos', validarJWT, obtenerProducto);

router.get('/productos/:datos', [
    validarJWT,
    param('datos', 'La búsqueda admite hasta 100 caracteres').isLength({ min: 1, max: 100 }),
    validarCampos,
], buscarProducto);

module.exports = router;
