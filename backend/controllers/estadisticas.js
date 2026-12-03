const { obtenerPanel } = require('../services/estadisticas');

async function obtenerEstadisticas(req, res) {
    try {
        const panel = await obtenerPanel(req.query.inicio, req.query.fin);
        return res.json({ ok: true, panel });
    } catch (error) {
        if (error instanceof RangeError) return res.status(400).json({ ok: false, msg: error.message });
        console.error('No se pudo consultar el panel de estadísticas:', error.message);
        return res.status(503).json({ ok: false, msg: 'No se han podido cargar las estadísticas. Inténtalo de nuevo.' });
    }
}

module.exports = { obtenerEstadisticas };