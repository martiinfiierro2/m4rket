// CUENTA DEMO · lo que recibe cada visita que pulsa «Probar sin registrarse» o abre /demo.
// Cada visita tiene su propia cuenta: lo que cambie una no lo ve otra. Se borra al caducar.
const HORA = 3600; // Segundos.

const DEMO = {
    duracion: 24 * HORA, // Vida de la cuenta y de su sesión. Al pasar, se borra con su lista y su actividad.
    nombre: 'Visitante', // Nombre y apellido de la cuenta; la app no los muestra.
    apellido: 'Demo',
    genero: 'Mujer', // Obligatorio en la tabla usuarios; no se usa en la app.
    // Lista inicial: nombre exacto del producto en database/catalogo.sql, cantidad y si ya está comprado.
    // Repartida por todo el supermercado, para que el mapa muestre varios pasillos.
    lista: [
        { producto: 'Manzana roja 1 kg', cantidad: 1 },
        { producto: 'Plátano 1 kg', cantidad: 1 },
        { producto: 'Tomate de ensalada 1 kg', cantidad: 2 },
        { producto: 'Pan de molde integral 500 g', cantidad: 1 },
        { producto: 'Leche semidesnatada 1 L', cantidad: 6 },
        { producto: 'Yogur natural 4 x 125 g', cantidad: 2 },
        { producto: 'Huevos medianos 6 unidades', cantidad: 1 },
        { producto: 'Macarrones 500 g', cantidad: 2 },
        { producto: 'Aceite de oliva 1 L', cantidad: 1 },
        { producto: 'Café molido natural 250 g', cantidad: 1, comprado: true },
        { producto: 'Atún al natural 160 g', cantidad: 3 },
        { producto: 'Chocolate negro 85 % 100 g', cantidad: 1 },
        { producto: 'Gel de ducha 750 ml', cantidad: 1, comprado: true },
    ],
};

module.exports = { DEMO };
