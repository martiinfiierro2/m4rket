// API de la app móvil. Es la única que se publica en internet: no importes aquí routes/admin.
const { crearApp } = require('./crear-app');

module.exports = crearApp(require('../routes/publicas'));
