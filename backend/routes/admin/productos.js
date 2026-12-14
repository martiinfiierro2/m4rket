const { body } = require('express-validator');
const { crearRouter } = require('../../helpers/crear-router');
const { validarCampos } = require('../../middleware/validar-campos');
const { obtenerAllProductos, crearProducto, actualizarProducto, borrarProducto } = require('../../controllers/productos');

const router = crearRouter();
const NUMERICOS_OPCIONALES = ['precio_kg', 'valor_energetico', 'grasas', 'grasas_saturadas', 'hidratos_carbono', 'azucares', 'fibra', 'proteina', 'sal'];

const validarProducto = [
    body('nombre', 'Indica un nombre de hasta 255 caracteres').trim().isLength({ min: 1, max: 255 }),
    body('marca', 'Indica una marca de hasta 255 caracteres').trim().isLength({ min: 1, max: 255 }),
    body('categoria', 'Indica una categoría de hasta 255 caracteres').trim().isLength({ min: 1, max: 255 }),
    body('ingredientes', 'Los ingredientes admiten hasta 255 caracteres').optional({ values: 'null' }).isLength({ max: 255 }),
    body('stock', 'El stock debe ser un entero igual o mayor que cero').isInt({ min: 0 }).toInt(),
    body('precio', 'El precio debe ser un número igual o mayor que cero').isFloat({ min: 0 }).toFloat(),
    body(NUMERICOS_OPCIONALES, 'Los valores nutricionales y el precio por kilo deben ser números positivos')
        .optional({ values: 'falsy' }).isFloat({ min: 0 }).toFloat(),
    validarCampos,
];

router.get('/allproductos', obtenerAllProductos);
router.post('/productos', validarProducto, crearProducto);
router.put('/productos/:id', validarProducto, actualizarProducto);
router.delete('/productos/:id', borrarProducto);

module.exports = router;
