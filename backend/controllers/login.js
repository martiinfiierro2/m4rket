const bcrypt = require('bcryptjs');
const { errorInterno } = require('../helpers/errores');
const { generarJWT } = require('../helpers/jwt');
const { Usuario } = require('../models/usuarios');

// La firma ya la ha comprobado validarJWT. El rol se relee para que un cambio llegue a la sesión.
const token = async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.uid);
        if (!usuario) return res.status(401).json({ ok: false, msg: 'Token con usuario no válido', token: '' });
        return res.json({ ok: true, msg: 'Token renovado', token: await generarJWT(usuario.id, usuario.rol) });
    } catch (error) {
        return errorInterno(res, error, 'No se ha podido renovar la sesión');
    }
};

const login = async (req, res) => {
    try {
        const { email, pwd } = req.body;
        const usuario = await Usuario.findOne({ where: { email } });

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
