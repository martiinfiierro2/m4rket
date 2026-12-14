const { crearRouter } = require('../../helpers/crear-router');
const { limitar } = require('../../middleware/limitar');
const { validarRegistro } = require('../../middleware/validar-usuario');
const { registrarUsuario } = require('../../controllers/usuarios');

const router = crearRouter();

router.post('/usuarios', validarRegistro, limitar('registro'), registrarUsuario);

module.exports = router;
