// Carga backend/.env.local (o .env) y comprueba lo imprescindible antes de arrancar.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const LONGITUD_MINIMA_SECRETO = 32;

// Con una clave corta o de ejemplo, cualquiera podría fabricar una sesión de administrador.
if ((process.env.JWTSECRETA || '').length < LONGITUD_MINIMA_SECRETO) {
    throw new Error(`JWTSECRETA debe tener al menos ${LONGITUD_MINIMA_SECRETO} caracteres. Revisa backend/.env.local.`);
}
