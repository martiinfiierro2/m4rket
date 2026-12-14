const { body } = require('express-validator');
const { validarCampos } = require('./validar-campos');

const PWD_MINIMO = 8;
const PWD_MAXIMO_BYTES = 72; // bcrypt ignora lo que pase de 72 bytes.
const ROLES = ['usuario', 'admin', 'superAdmin'];

const texto = (campo, msg) => body(campo, msg).isString().bail().trim().isLength({ min: 1, max: 100 });

const datosUsuario = [
    body('email', 'Indica un correo válido').isString().bail().trim().toLowerCase().isEmail().isLength({ max: 255 }),
    texto('nombre', 'Indica un nombre de hasta 100 caracteres'),
    texto('apellido', 'Indica un apellido de hasta 100 caracteres'),
    body('genero', 'El género no es válido').isIn(['Hombre', 'Mujer']),
    body('pwd', `La contraseña debe tener al menos ${PWD_MINIMO} caracteres`).isString().bail().isLength({ min: PWD_MINIMO }),
    body('pwd', 'La contraseña es demasiado larga').custom(pwd => Buffer.byteLength(String(pwd)) <= PWD_MAXIMO_BYTES),
];

const validarRegistro = [...datosUsuario, validarCampos];
const validarUsuarioConRol = [...datosUsuario, body('rol', 'Rol no permitido').isIn(ROLES), validarCampos];

module.exports = { validarRegistro, validarUsuarioConRol };
