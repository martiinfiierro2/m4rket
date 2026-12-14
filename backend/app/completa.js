// API pública más la administración. Solo para uso local, junto al panel.
const { crearApp } = require('./crear-app');

module.exports = crearApp(
    require('../routes/publicas'),
    require('../routes/web'),
    require('../routes/admin'),
);
