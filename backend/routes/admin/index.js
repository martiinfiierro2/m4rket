// Administración del establecimiento. Solo la carga app/completa.js.
const { Router } = require('express');
const { validarJWT } = require('../../middleware/validar-jwt');
const { requiereRol } = require('../../middleware/requiere-rol');

const router = Router();

// Todo lo que cuelga de aquí exige personal del establecimiento; usuarios.js lo restringe más.
router.use(validarJWT, requiereRol('admin', 'superAdmin'));

router.use(require('./usuarios'));
router.use(require('./productos'));
router.use(require('./ubicaciones'));
router.use(require('./Enubicacion'));
router.use(require('./tipoPromo'));
router.use(require('./promociones'));
router.use(require('./Enpromocion'));
router.use(require('./datosContadores'));
router.use(require('./datosTiempo'));
router.use(require('./uploads'));

module.exports = router;
