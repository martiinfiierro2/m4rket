const { crearRouter } = require('../../helpers/crear-router');
const { limitar } = require('../../middleware/limitar');
const { crearDemo } = require('../../controllers/demo');

const router = crearRouter();

// Sin datos de entrada: la cuenta sale entera de config/demo.js.
router.post('/demo', limitar('demo'), crearDemo);

module.exports = router;
