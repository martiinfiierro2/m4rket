const jwt = require('jsonwebtoken');

const DURACION_SESION = 24 * 3600; // Segundos. Las cuentas demo usan la suya, en config/demo.js.

const generarJWT = (uid, rol, segundos = DURACION_SESION) => new Promise((resolve, reject) => {
    jwt.sign({ uid, rol }, process.env.JWTSECRETA, { expiresIn: segundos }, (err, token) => {
        if (err) {
            console.log(err);
            reject('No se pudo generar el JWT');
        } else {
            resolve(token);
        }
    });
});

module.exports = { generarJWT, DURACION_SESION };
