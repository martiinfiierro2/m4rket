const { crearRouter } = require('../../helpers/crear-router');
const { check } = require('express-validator');
const { validarCampos } = require('../../middleware/validar-campos');
const { obtenerUbicacion, obtenerTodasUbicaciones, crearUbicacion, actualizarUbicacion, borrarUbicacion } = require('../../controllers/ubicaciones');

const router = crearRouter();

router.get('/ubicaciones', obtenerUbicacion);
router.get('/todasUbicaciones', obtenerTodasUbicaciones);

router.post('/ubicaciones', [
    check('referencia', "La referencia está vacía").not().isEmpty(),
    check('posicion', 'La posición debe ser un entero igual o mayor que cero').isInt({ min: 0 }),
    validarCampos,
], crearUbicacion);

router.put('/ubicaciones/:id', [
    check('referencia', "La referencia está vacía").not().isEmpty(),
    check('posicion', 'La posición debe ser un entero igual o mayor que cero').isInt({ min: 0 }),
    validarCampos,
], actualizarUbicacion);

router.delete('/ubicaciones/:id', validarCampos, borrarUbicacion)

module.exports = router;
