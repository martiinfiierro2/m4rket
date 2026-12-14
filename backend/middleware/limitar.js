const crypto = require('crypto');
const { QueryTypes } = require('sequelize');
const sequelize = require('../database/conexionDB');
const { LIMITES } = require('../config/limites');
const { errorInterno } = require('../helpers/errores');

const PROBABILIDAD_LIMPIEZA = 0.01; // Una de cada cien peticiones borra los contadores caducados.

// Suma y lee en una sola consulta: así dos peticiones simultáneas no cuentan como una.
const SUMAR = `INSERT INTO limites_uso AS l (clave, cuenta, caduca) VALUES (:clave, 1, NOW() + :segundos * INTERVAL '1 second')
    ON CONFLICT (clave) DO UPDATE SET
        cuenta = CASE WHEN l.caduca <= NOW() THEN 1 ELSE l.cuenta + 1 END,
        caduca = CASE WHEN l.caduca <= NOW() THEN EXCLUDED.caduca ELSE l.caduca END
    RETURNING cuenta, CEIL(EXTRACT(EPOCH FROM caduca - NOW()))::int AS espera`;

// Vercel escribe x-real-ip y descarta la que envíe el cliente. Fuera de Vercel esa cabecera se puede falsificar.
function ipCliente(req) {
    const ip = (process.env.VERCEL && req.header('x-real-ip')) || req.socket.remoteAddress || '';
    // Una conexión IPv6 dispone de millones de direcciones: se cuenta su red, los cuatro primeros grupos.
    return ip.includes(':') && !ip.includes('.') ? ip.split(':').slice(0, 4).join(':') : ip;
}

const IDENTIDAD = {
    ip: ipCliente,
    correo: req => req.body.email,
    usuario: req => String(req.uid),
    todos: () => 'todos',
};

// La clave secreta impide averiguar una IP o un correo a partir de su huella.
const huella = valor => crypto.createHmac('sha256', process.env.JWTSECRETA).update(valor).digest('hex').slice(0, 32);

const textoEspera = segundos => segundos < 90 ? 'un minuto' : segundos < 5400 ? `${Math.ceil(segundos / 60)} minutos` : `${Math.ceil(segundos / 3600)} horas`;

// Se coloca después de las validaciones: lo que ya se rechaza no necesita consultar la base.
const limitar = nombre => async (req, res, next) => {
    try {
        for (const { por, maximo, segundos } of LIMITES[nombre]) {
            const clave = `${nombre}:${por}:${segundos}:${huella(IDENTIDAD[por](req))}`;
            const [{ cuenta, espera }] = await sequelize.query(SUMAR, { replacements: { clave, segundos }, type: QueryTypes.SELECT });
            if (cuenta > maximo) {
                res.set('Retry-After', String(espera));
                return res.status(429).json({ ok: false, msg: `Demasiados intentos. Vuelve a probar en ${textoEspera(espera)}.` });
            }
        }
        if (Math.random() < PROBABILIDAD_LIMPIEZA) await sequelize.query('DELETE FROM limites_uso WHERE caduca < NOW()');
    } catch (error) {
        return errorInterno(res, error, 'No se ha podido completar la operación');
    }
    return next();
};

module.exports = { limitar };
