const { crearRouter } = require('../../helpers/crear-router');
const { check } = require('express-validator');
const { validarCampos } = require('../../middleware/validar-campos');

const { obtenerPromociones, crearPromocion, actualizarPromocion, borrarPromocion } = require('../../controllers/promociones');

const router = crearRouter();

router.get('/promociones', obtenerPromociones);

router.post('/promociones', [
    check('nombre', "El nombre está vacío").not().isEmpty(),
    check('fecha_ini', "La fecha de inicio está vacía").not().isEmpty(),
    check('fecha_fin', "La fecha de fin está vacía").not().isEmpty(),
    validarCampos,
], crearPromocion);

router.put('/promociones/:id', [
    check('nombre', "El nombre está vacío").not().isEmpty(),
    check('fecha_ini', "La fecha de inicio está vacía").not().isEmpty(),
    check('fecha_fin', "La fecha de fin está vacía").not().isEmpty(),
    validarCampos,
], actualizarPromocion);

router.delete('/promociones/:id', borrarPromocion);



module.exports = router;
