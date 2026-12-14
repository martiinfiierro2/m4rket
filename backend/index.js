// Arranque local: API completa, accesible solo desde este equipo.
const app = require('./app/completa');

const PUERTO = process.env.PORT || 3030;
const ANFITRION = '127.0.0.1';

app.listen(PUERTO, ANFITRION, () => console.log(`API completa en http://${ANFITRION}:${PUERTO}/api`));
