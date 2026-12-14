const jwt = require('jsonwebtoken');

// El token solo se acepta en la cabecera: en la URL acabaría en registros e historiales.
const validarJWT = (req, res, next) => {
    const token = req.header('x-token');
    if (!token) return res.status(401).json({ ok: false, msg: 'Falta token de autorización' });

    try {
        const { uid, rol } = jwt.verify(token, process.env.JWTSECRETA, { algorithms: ['HS256'] });
        req.uid = uid;
        req.rol = rol;
    } catch {
        return res.status(401).json({ ok: false, msg: 'Token no válido' });
    }
    next();
};

module.exports = { validarJWT };
