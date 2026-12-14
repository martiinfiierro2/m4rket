// MariaDB comparaba sin distinguir mayúsculas ni tildes. Postgres sí las distingue, así que
// se igualan los dos lados: «platano» sigue encontrando «Plátano».
const { Op, col, fn, where } = require('sequelize');

const sinTildes = texto => String(texto).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const columna = (modelo, campo) => fn('LOWER', fn('unaccent', col(`${modelo.name}.${campo}`)));

// % y _ son comodines de LIKE: se escapan para buscarlos como texto normal.
const contiene = (modelo, campo, texto) =>
    where(columna(modelo, campo), { [Op.like]: `%${sinTildes(texto).replace(/[\\%_]/g, '\\$&')}%` });

const mismoTexto = (modelo, campo, texto) => where(columna(modelo, campo), sinTildes(texto));

module.exports = { contiene, mismoTexto };
