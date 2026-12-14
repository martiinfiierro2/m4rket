const { body, query } = require('express-validator');
const { crearRouter } = require('../../helpers/crear-router');
const { limitar } = require('../../middleware/limitar');
const { validarCampos } = require('../../middleware/validar-campos');
const { validarJWT } = require('../../middleware/validar-jwt');
const { EVENTOS } = require('../../services/estadisticas');
const { obtenerDatosContadores, crearDatosContadores } = require('../../controllers/datosContadores');

const SEGUNDOS_MAXIMOS = 86400; // Un tramo de uso no puede pasar de un día.
const router = crearRouter();

// La app solo consulta sus propias búsquedas. El resto de estadísticas sigue hasta routes/admin, si está cargada.
router.get('/contadores', [
    (req, res, next) => next(req.query.nombre === 'buscadousu' ? undefined : 'route'),
    validarJWT,
    query(['inicio', 'fin'], 'La fecha no es válida').optional().isISO8601(),
    validarCampos,
], obtenerDatosContadores);

router.post('/contadores', [
    validarJWT,
    body('nombre', 'El evento no es válido').isIn(EVENTOS),
    body('idProd', 'El producto no es válido').optional({ values: 'null' }).isInt({ min: 1 }).toInt(),
    body('tiempo_uso', 'El tiempo de uso no es válido').optional({ values: 'null' }).isFloat({ min: 0, max: SEGUNDOS_MAXIMOS }).toFloat(),
    validarCampos,
    limitar('escritura'),
], crearDatosContadores);

module.exports = router;
