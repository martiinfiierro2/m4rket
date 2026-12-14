const { crearRouter } = require('../../helpers/crear-router');
const { validarRegistro } = require('../../middleware/validar-usuario');
const { registrarUsuario } = require('../../controllers/usuarios');

const router = crearRouter();

router.post('/usuarios', validarRegistro, registrarUsuario);

module.exports = router;
