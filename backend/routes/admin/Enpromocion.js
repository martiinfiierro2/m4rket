const { crearRouter } = require('../../helpers/crear-router');
const { check } = require('express-validator');
const { validarCampos } = require('../../middleware/validar-campos');
const { obtenerProductoPromocion, crearProductoPromocion, borrarProductoPromocion, actualizarProductoPromocion } = require('../../controllers/Enpromocion');

const router = crearRouter();

router.get('/enpromocion', obtenerProductoPromocion);

router.post('/enpromocion', [ 
    check('fecha', "La fecha está vacía").not().isEmpty(),
    check('precio', "El precio está vacío").not().isEmpty(),
    check('idPromo', "El id de la promoción está vacío").not().isEmpty(),
    check('idProd', "El id del producto está vacío").not().isEmpty(),
    validarCampos,
], crearProductoPromocion);

router.put('/enpromocion/:id', [ 
    check('fecha', "La fecha está vacía").not().isEmpty(),
    check('precio', "El precio está vacío").not().isEmpty(),
    check('idPromo', "El id de la promoción está vacío").not().isEmpty(),
    check('idProd', "El id del producto está vacío").not().isEmpty(),
    validarCampos,
], actualizarProductoPromocion);

router.delete('/enpromocion/:id', validarCampos, borrarProductoPromocion)

module.exports = router;
