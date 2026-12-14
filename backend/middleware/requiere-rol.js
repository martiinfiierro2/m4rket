// Se usa siempre después de validarJWT, que es quien rellena req.rol.
const requiereRol = (...roles) => (req, res, next) =>
    roles.includes(req.rol) ? next() : res.status(403).json({ ok: false, msg: 'No tienes permiso para esta operación' });

module.exports = { requiereRol };
