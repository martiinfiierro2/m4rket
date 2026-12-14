const fileUpload = require('express-fileupload');
const { crearRouter } = require('../../helpers/crear-router');
const { subirArchivo } = require('../../controllers/uploads');

const MEGABYTES_MAXIMOS = Number(process.env.MAXSIZEUPLOAD) || 5;
const router = crearRouter();

// El archivo se lee aquí, ya comprobados la sesión y el rol, y no en todas las peticiones.
router.post('/uploads/:tipo/:id', fileUpload({
    limits: { fileSize: MEGABYTES_MAXIMOS * 1024 * 1024, files: 1 },
    abortOnLimit: true,
    createParentPath: true,
}), subirArchivo);

module.exports = router;
