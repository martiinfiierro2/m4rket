const { body } = require('express-validator');
const { crearRouter } = require('../../helpers/crear-router');
const { limitar } = require('../../middleware/limitar');
const { validarCampos } = require('../../middleware/validar-campos');
const { validarJWT } = require('../../middleware/validar-jwt');
const { login, token } = require('../../controllers/login');

const router = crearRouter();

router.get('/token', validarJWT, token);

router.post('/login', [
    body('email', 'El campo email es obligatorio').isString().bail().trim().toLowerCase().notEmpty(),
    body('pwd', 'El campo contraseña es obligatorio').isString().bail().notEmpty(),
    validarCampos,
    limitar('acceso'),
], login);

module.exports = router;
