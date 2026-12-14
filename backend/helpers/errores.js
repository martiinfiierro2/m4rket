// El detalle se queda en el registro del servidor: un error de Sequelize incluye SQL y datos.
function errorInterno(res, error, msg) {
    console.error(msg + ':', error);
    return res.status(500).json({ ok: false, msg });
}

module.exports = { errorInterno };
