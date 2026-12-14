const { crearRouter } = require('../../helpers/crear-router');
const { check } = require('express-validator');
const { validarCampos } = require('../../middleware/validar-campos');
const { obtenerProductoUbicacion, crearProductoUbicacion, borrarProductoUbicacion, actualizarProductoUbicacion } = require('../../controllers/Enubicacion');

const router = crearRouter();

router.get('/enubicacion', obtenerProductoUbicacion);

router.post('/enubicacion', [  
    check('idProd', "El id de producto está vacío").not().isEmpty(),
    check('idUbi', "El id de ubicación está vacío").not().isEmpty(),
    check('fecha_ini', 'La fecha de inicio no es válida').optional({ nullable: true, checkFalsy: true }).isISO8601(),
    check('fecha_fin', 'La fecha de fin no es válida').optional({ nullable: true, checkFalsy: true }).isISO8601(),
    validarCampos,
], crearProductoUbicacion);

router.put('/enubicacion/:id', [ 
    check('idProd', "El id de producto está vacío").not().isEmpty(),
    check('idUbi', "El id de ubicación está vacío").not().isEmpty(),
    check('fecha_ini', 'La fecha de inicio no es válida').optional({ nullable: true, checkFalsy: true }).isISO8601(),
    check('fecha_fin', 'La fecha de fin no es válida').optional({ nullable: true, checkFalsy: true }).isISO8601(),
    validarCampos,
], actualizarProductoUbicacion);

router.delete('/enubicacion/:id', validarCampos, borrarProductoUbicacion)

module.exports = router;
