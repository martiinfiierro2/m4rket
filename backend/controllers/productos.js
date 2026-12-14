const { errorInterno } = require('../helpers/errores');
const { Producto } = require('../models/productos');
const { Ubicacion } = require('../models/ubicaciones');
const { Promocion } = require('../models/promociones');
const { Op } = require('sequelize');
const { contiene } = require('../helpers/busqueda');

const FOTO_POR_DEFECTO = 'no-imagen.png';
const CAMPOS_EDITABLES = ['nombre', 'marca', 'categoria', 'stock', 'precio', 'precio_kg', 'ingredientes', 'valor_energetico',
    'grasas', 'grasas_saturadas', 'hidratos_carbono', 'azucares', 'fibra', 'proteina', 'sal'];

// «foto» queda fuera a propósito: solo la cambia la subida, porque al sustituirla se borra el archivo anterior.
const datosProducto = body => Object.fromEntries(CAMPOS_EDITABLES.filter(campo => campo in body)
    .map(campo => [campo, body[campo] === '' ? null : body[campo]]));

const obtenerAllProductos = async(req, res) => {
    try{
        let [productos] = await Promise.all([
            Producto.findAll({
                order: [['id', 'ASC']],
                include: [
                    Ubicacion,
                    Promocion,
                ]
            }),
        ]);
        res.json({
            ok: true,
            msg: 'getAllProductos',
            productos: productos
        });
    }catch (error) {
        return errorInterno(res, error, 'Error obteniendo todos productos');
    }
}

const obtenerProducto = async(req, res) => {
    const id = req.query.id;

    //Paginación 
    const desde = Number(req.query.desde) || 0; //Si no dan nada o no dan un numero es 0
    const registropp = 4;

    try{
        let productos, total;
        if(id){
            productos = await Producto.findOne({ 
                where: { id: id },
                include: [
                    Ubicacion,
                    Promocion,
                ]
            });
            if(!productos){
                return res.json({
                    ok: false,
                    msg: 'El id del producto debe ser válido'
                });
            }
        }
        else{
            [productos, total] = await Promise.all([
                Producto.findAll({
                    order: [['id', 'ASC']],
                    offset: desde,
                    limit: registropp,
                    include: [
                        Ubicacion,
                        Promocion,
                    ]
                }),
                //Total de usuarios que hay en la base de datos
                Producto.count()
            ]);
        }
        res.json({
            ok: true,
            msg: 'getProductos',
            productos: productos,
            page: {
                desde,
                registropp,
                total
            }
        });
    }catch (error) {
        return errorInterno(res, error, 'Error obteniendo productos');
    }
};

const obtenerProductoDataset = async(req, res) => {
    const id = req.query.id;

    //Paginación 
    const desde = Number(req.query.desde) || 0; //Si no dan nada o no dan un numero es 0
    const registropp = 4;

    try{
        let productos, total;
        if(id){
            productos = await Producto.findOne({ 
                where: { id: id },
                include: [
                    Ubicacion,
                    Promocion,
                ]
            });
            if(!productos){
                return res.json({
                    ok: false,
                    msg: 'El id del producto debe ser válido'
                });
            }
        }
        else{
            [productos, total] = await Promise.all([
                Producto.findAll({
                    order: [['id', 'ASC']],
                    offset: desde,
                    limit: registropp,
                    include: [
                        Ubicacion,
                        Promocion,
                    ]
                }),
                //Total de usuarios que hay en la base de datos
                Producto.count()
            ]);
        }
        res.json({
            ok: true,
            msg: 'getProductos',
            productos: productos,
            page: {
                desde,
                registropp,
                total
            }
        });
    }catch (error) {
        return errorInterno(res, error, 'Error obteniendo productos para el dataset');
    }
};

const buscarProducto = async(req, res) => {
    const datos = req.params.datos;

    //Paginación 
    const desde = Number(req.query.desde) || 0; //Si no dan nada o no dan un numero es 0
    const registropp = 100000;

    try{
        let productos, total;

        //Comprobacion si se ordena por cantidad(ASC/DESC) o precio(ASC/DESC)
        switch (datos) {
            case 'cantidadDESC':
                    [productos, total] = await Promise.all([
                    Producto.findAll({
                        order: [['stock', 'DESC'], ['id', 'ASC']],
                        offset: desde,
                        limit: registropp,
                        include: [
                            Ubicacion,
                            Promocion,
                        ]
                    }),
                    //Total de usuarios que hay en la base de datos
                    Producto.count()
                    ]);

                break;
            case 'cantidadASC':
                    [productos, total] = await Promise.all([
                    Producto.findAll({
                        order: [['stock', 'ASC'], ['id', 'ASC']],
                        offset: desde,
                        limit: registropp,
                        include: [
                            Ubicacion,
                            Promocion,
                        ]
                    }),
                    //Total de usuarios que hay en la base de datos
                    Producto.count()
                    ]);

                break;
            case 'precioASC':
                    [productos, total] = await Promise.all([
                    Producto.findAll({
                        order: [['precio', 'ASC'], ['id', 'ASC']],
                        offset: desde,
                        limit: registropp,
                        include: [
                            Ubicacion,
                            Promocion,
                        ]
                    }),
                    //Total de usuarios que hay en la base de datos
                    Producto.count()
                    ]);

                break;
            case 'precioDESC':
                    [productos, total] = await Promise.all([
                    Producto.findAll({
                        order: [['precio', 'DESC'], ['id', 'ASC']],
                        offset: desde,
                        limit: registropp,
                        include: [
                            Ubicacion,
                            Promocion,
                        ]
                    }),
                    //Total de usuarios que hay en la base de datos
                    Producto.count()
                    ]);

                break;
                   
            default:
                    [productos, total] = await Promise.all([
                        Producto.findAll({
                            order: [['id', 'ASC']],
                            where: {
                                [Op.or]: [
                                    contiene(Producto, 'nombre', datos),
                                    contiene(Producto, 'marca', datos),
                                    contiene(Producto, 'categoria', datos),
                                ],
                            },
                            offset: desde,
                            limit: registropp,
                            include: [
                                Ubicacion,
                                Promocion,
                            ]
                        }),
                        //Total de usuarios que hay en la base de datos
                        Producto.count()
                    ]);
                break;
            
        }

        
        res.json({
            ok: true,
            msg: 'buscarProductos',
            productos: productos,
            page: {
                desde,
                registropp,
                total
            }
        });
    }catch (error) {
        return errorInterno(res, error, 'Error buscando productos');
    }
}


const crearProducto = async(req, res) => {
    
    try{
        
        const producto = await Producto.create({ ...datosProducto(req.body), foto: FOTO_POR_DEFECTO });

        res.json({
            ok: true,
            msg: 'crearProductos',
            producto: producto
        });
    }catch (error) {
        return errorInterno(res, error, 'Error creando el producto');
    }
    
}

const actualizarProducto = async(req,res) => {
    try{
        const id = req.params.id;
        const producto = await Producto.findByPk(id);

        await producto.update(datosProducto(req.body));
        
        res.json({
            ok: true,
            msg: 'actualizarProducto',
            producto: producto
        });
    }catch (error){
        return errorInterno(res, error, 'Error actualizando el producto');
    }
}

const borrarProducto = async(req, res) => {
    try{
        const id = req.params.id;
        const producto = await Producto.findByPk(id);
        await producto.destroy();

        res.json({
            ok: true,
            msg: 'borrarUsuario',
            producto: producto
        });
    }catch (error){
        return res.status(400).json({
            ok: false,
            msg: 'Error borrando el producto'
        });
    }
}

module.exports = { obtenerAllProductos, obtenerProducto, crearProducto, obtenerProductoDataset, actualizarProducto, borrarProducto, buscarProducto };
