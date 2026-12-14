const { crearRouter } = require('../../helpers/crear-router');
const { check } = require('express-validator');
const { validarCampos } = require('../../middleware/validar-campos');
const { obtenerDatosTiempo, crearDatosTiempo, borrarDatosTiempo } = require('../../controllers/datosTiempo');

const router = crearRouter();

router.get('/tiempos', obtenerDatosTiempo);

router.post('/tiempos', [ 
    check('nombre', "El nombre de la estadística está vacío").not().isEmpty(),
    check('fecha_ini', "La fecha de inicio está vacía").not().isEmpty(),
    check('fecha_fin', "La fecha de fin está vacía").not().isEmpty(),
    validarCampos,
], crearDatosTiempo);

router.delete('/tiempos/:id', validarCampos, borrarDatosTiempo);

module.exports = router;
