// Lo común a las dos API: cabeceras, JSON, registro y respuesta ante errores.
// No activa CORS: los clientes llaman a /api desde su mismo origen.
require('../config/entorno');
const express = require('express');
const helmet = require('helmet');
const logger = require('morgan');

function crearApp(...routers) {
    const app = express();
    app.use(helmet());
    app.use(logger('dev'));
    app.use(express.json());

    for (const router of routers) app.use('/api', router);

    app.use((req, res) => res.status(404).json({ ok: false, msg: 'Ruta no encontrada' }));

    // Express identifica el gestor de errores por sus cuatro parámetros.
    app.use((error, req, res, next) => {
        if (res.headersSent) return next(error);
        const estado = error.status >= 400 && error.status < 500 ? error.status : 500;
        if (estado === 500) console.error(error);
        return res.status(estado).json({ ok: false, msg: estado === 500 ? 'Error interno' : 'Petición no válida' });
    });
    return app;
}

module.exports = { crearApp };
