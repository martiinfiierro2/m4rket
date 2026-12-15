const bcrypt = require('bcryptjs');
const { errorInterno } = require('../helpers/errores');
const { generarJWT, DURACION_SESION } = require('../helpers/jwt');
const { Usuario } = require('../models/usuarios');

// Una cuenta demo no puede alargar su sesión más allá de su caducidad.
const segundosRestantes = usuario => usuario.caduca
    ? Math.min(DURACION_SESION, Math.floor((new Date(usuario.caduca).getTime() - Date.now()) / 1000))
    : DURACION_SESION;

// La firma ya la ha comprobado validarJWT. El rol se relee para que un cambio llegue a la sesión.
const token = async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.uid);
        const segundos = usuario ? segundosRestantes(usuario) : 0;
        if (segundos <= 0) return res.status(401).json({ ok: false, msg: 'Token con usuario no válido', token: '' });
        return res.json({ ok: true, msg: 'Token renovado', token: await generarJWT(usuario.id, usuario.rol, segundos) });
    } catch (error) {
        return errorInterno(res, error, 'No se ha podido renovar la sesión');
    }
};

const login = async (req, res) => {
    try {
        const { email, pwd } = req.body;
        // Las cuentas demo no tienen contraseña conocida: solo se entra en ellas con /demo.
        const usuario = await Usuario.findOne({ where: { email, caduca: null } });

        // Mismo mensaje en ambos casos, para no revelar qué correos están registrados.
        if (!usuario || !await bcrypt.compare(pwd, usuario.pwd)) {
            return res.status(400).json({ ok: false, msg: 'Campos incorrectos', token: '' });
        }
        return res.json({
            ok: true,
            msg: 'login',
            token: await generarJWT(usuario.id, usuario.rol),
            idUsuario: usuario.id,
            email: usuario.email,
            rol: usuario.rol,
        });
    } catch (error) {
        return errorInterno(res, error, 'errorLogin');
    }
};

module.exports = { login, token };
