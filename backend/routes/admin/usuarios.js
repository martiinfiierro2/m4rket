const { crearRouter } = require('../../helpers/crear-router');
const { requiereRol } = require('../../middleware/requiere-rol');
const { validarUsuarioConRol } = require('../../middleware/validar-usuario');
const { obtenerUsuarios, crearUsuarioConRol, actualizarUsuario, borrarUsuario } = require('../../controllers/usuarios');

const router = crearRouter();
const soloSuperAdmin = requiereRol('superAdmin');

// Un admin puede ver su propia ficha, que es lo que muestra la barra lateral del panel.
router.get('/usuarios', (req, res, next) =>
    Number(req.query.id) === Number(req.uid) ? next() : soloSuperAdmin(req, res, next), obtenerUsuarios);

// Ruta propia: POST /usuarios es el registro público, que siempre crea cuentas de tipo usuario.
router.post('/admin/usuarios', soloSuperAdmin, validarUsuarioConRol, crearUsuarioConRol);
router.put('/usuarios/:id', soloSuperAdmin, validarUsuarioConRol, actualizarUsuario);
router.delete('/usuarios/:id', soloSuperAdmin, borrarUsuario);

module.exports = router;
