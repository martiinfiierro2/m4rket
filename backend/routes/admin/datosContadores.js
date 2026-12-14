const { crearRouter } = require('../../helpers/crear-router');
const { obtenerDatosContadores, borrarDatosContadores } = require('../../controllers/datosContadores');
const { obtenerEstadisticas } = require('../../controllers/estadisticas');

const router = crearRouter();

router.get('/contadores', obtenerDatosContadores);
router.get('/estadisticas', obtenerEstadisticas);
router.delete('/contadores/:id', borrarDatosContadores);

module.exports = router;
