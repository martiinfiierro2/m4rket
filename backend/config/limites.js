// LÍMITES DE USO · cuántas peticiones se admiten y en cuánto tiempo. Al pasarse, la API responde 429.
// «por» indica a quién se cuenta: ip, correo, usuario (el de la sesión) o todos (el conjunto de visitas).
const MINUTO = 60, HORA = 3600, DIA = 86400; // Segundos.

const LIMITES = {
    // Frena a quien prueba contraseñas. Varias personas de una oficina pueden compartir la misma IP.
    acceso: [
        { por: 'ip', maximo: 20, segundos: 15 * MINUTO },
        { por: 'correo', maximo: 50, segundos: HORA }, // Contra ataques a una cuenta desde muchas IP.
    ],
    // Frena la creación de cuentas en masa.
    registro: [
        { por: 'ip', maximo: 10, segundos: HORA },
        { por: 'todos', maximo: 200, segundos: DIA },
    ],
    // Cuentas demo: una por visita. Una oficina comparte IP, así que se deja margen.
    demo: [
        { por: 'ip', maximo: 20, segundos: HORA },
        { por: 'todos', maximo: 500, segundos: DIA },
    ],
    // Lista y eventos. Vaciar la lista hace dos peticiones por producto: no conviene bajar de 300 por minuto.
    escritura: [
        { por: 'usuario', maximo: 400, segundos: MINUTO },
        { por: 'usuario', maximo: 4000, segundos: DIA },
    ],
};

module.exports = { LIMITES };
