const { validationResult } = require('express-validator');

// Corta la petición si alguna validación de la ruta ha fallado.
const validarCampos = (req, res, next) => {
    const erroresVal = validationResult(req);
    if (!erroresVal.isEmpty()) {
        // Solo los mensajes: los errores completos devuelven el valor recibido, incluida la contraseña.
        const errores = erroresVal.array({ onlyFirstError: true }).map(({ path, msg }) => ({ campo: path, msg }));
        return res.status(400).json({ ok: false, msg: errores[0].msg, errores });
    }
    next();
};

module.exports = { validarCampos };
