// Consulta sin sesión que usa la página «dataset» de la web.
const { crearRouter } = require('../../helpers/crear-router');
const { obtenerProductoDataset } = require('../../controllers/productos');

const router = crearRouter();

router.get('/dataset/productos', obtenerProductoDataset);

module.exports = router;
