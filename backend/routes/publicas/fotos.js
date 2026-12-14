// Las fotos del catálogo son públicas: así las imágenes no necesitan llevar el token en la URL.
const { crearRouter } = require('../../helpers/crear-router');
const { enviarArchivo } = require('../../controllers/uploads');

const router = crearRouter();

router.get(['/uploads/:tipo/:nombrearchivo', '/uploadsDataset/:tipo/:nombrearchivo'], enviarArchivo);

module.exports = router;
