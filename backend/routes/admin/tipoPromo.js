const { crearRouter } = require('../../helpers/crear-router');
const { check } = require('express-validator');
const { validarCampos } = require('../../middleware/validar-campos');

const { obtenerTipoPromocion, crearTipoPromocion, actualizarTipoPromocion, borrarTipoPromocion } = require('../../controllers/tipoPromo');

const router = crearRouter();

router.get('/tipopromo', obtenerTipoPromocion);

router.post('/tipopromo', [
    check('nombre', "El nombre está vacío").not().isEmpty(),
    check('descripcion', "La descripción está vacía").not().isEmpty(),
    validarCampos,
], crearTipoPromocion);

router.put('/tipopromo/:id', [
    check('nombre', "El nombre está vacío").not().isEmpty(),
    check('descripcion', "La descripción está vacía").not().isEmpty(),
    validarCampos,
], actualizarTipoPromocion);

router.delete('/tipopromo/:id', validarCampos, borrarTipoPromocion);

module.exports = router;
