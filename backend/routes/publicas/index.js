// Rutas que usa la app móvil. Todo lo que se añada aquí queda accesible desde internet.
const { Router } = require('express');
const router = Router();

router.use(require('./login'));
router.use(require('./registro'));
router.use(require('./demo'));
router.use(require('./productos'));
router.use(require('./listaCompra'));
router.use(require('./eventos'));
router.use(require('./fotos'));

module.exports = router;
