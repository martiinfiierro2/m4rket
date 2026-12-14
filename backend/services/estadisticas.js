const { QueryTypes, Transaction } = require('sequelize');
const sequelize = require('../database/conexionDB');

const EVENTOS = ['buscado', 'anadido', 'eliminado', 'comprado', 'activo', 'localizado', 'qr', 'secciones'];
const EVENTOS_PRODUCTO = ['buscado', 'anadido', 'eliminado', 'comprado', 'localizado', 'qr'];
const DIA = 86400000;
const numero = valor => Number.isFinite(Number(valor)) ? Number(valor) : 0;
const media = (total, base) => base > 0 ? total / base : null;

function sumarDias(fecha, dias) {
    return new Date(Date.parse(fecha + 'T00:00:00Z') + dias * DIA).toISOString().slice(0, 10);
}

function periodoValido(inicio, fin) {
    const valida = fecha => typeof fecha === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(fecha) &&
        Number(fecha.slice(0, 4)) >= 1970 && Number(fecha.slice(0, 4)) <= 9998 &&
        Number.isFinite(Date.parse(fecha + 'T00:00:00Z')) && sumarDias(fecha, 0) === fecha;
    if (!valida(inicio) || !valida(fin)) throw new RangeError('Indica dos fechas válidas con formato AAAA-MM-DD.');
    const dias = (Date.parse(fin) - Date.parse(inicio)) / DIA + 1;
    if (dias < 1 || dias > 366) throw new RangeError('El intervalo debe contener entre 1 y 366 días, con el inicio anterior o igual al fin.');
    return { inicio, fin, dias, anterior: { inicio: sumarDias(inicio, -dias), fin: sumarDias(inicio, -1) } };
}

function comparacion(actual, anterior) {
    return { actual, anterior, cambioPorcentaje: anterior > 0 ? (actual - anterior) / anterior * 100 : actual === 0 ? 0 : null };
}

function construirPanel(periodo, resumen, diarios, productos, zonas, sinZona) {
    const resumenPeriodo = nombre => resumen.find(row => row.periodo === nombre) || {};
    const actual = resumenPeriodo('actual'), anterior = resumenPeriodo('anterior');
    const indicadores = Object.fromEntries(EVENTOS.map(tipo => [tipo, comparacion(numero(actual[tipo]), numero(anterior[tipo]))]));
    const construirUso = nombre => {
        const row = resumenPeriodo(nombre);
        const usuarioDias = diarios.filter(d => d.periodo === nombre).reduce((s, d) => s + numero(d.usuariosConTiempo), 0);
        return {
            tramos: numero(row.activo), tramosConDuracion: numero(row.tramosConDuracion),
            segundosTotales: numero(row.segundosTotales), usuarioDias,
            mediaTramo: media(numero(row.segundosTotales), numero(row.tramosConDuracion)),
            mediaUsuarioDia: media(numero(row.segundosIdentificados), usuarioDias)
        };
    };
    const porDia = new Map(diarios.filter(d => d.periodo === 'actual').map(d => [d.fecha, d]));
    const diario = Array.from({ length: periodo.dias }, (_, i) => {
        const fecha = sumarDias(periodo.inicio, i), row = porDia.get(fecha) || {};
        return { fecha, usuarios: numero(row.usuarios), ...Object.fromEntries(EVENTOS.map(tipo => [tipo, numero(row[tipo])])) };
    });
    const filasZonas = zonas.map(z => ({ referencia: String(z.referencia), consultas: numero(z.consultas) }));
    const asociaciones = filasZonas.reduce((sum, z) => sum + z.consultas, 0);
    const consultas = indicadores.buscado.actual + indicadores.localizado.actual;
    const sinUbicacion = numero(sinZona[0]?.sinUbicacion);
    return {
        periodo, indicadores, usuarios: comparacion(numero(actual.usuarios), numero(anterior.usuarios)),
        uso: { actual: construirUso('actual'), anterior: construirUso('anterior') },
        relacionComprasAltas: media(indicadores.comprado.actual * 100, indicadores.anadido.actual),
        diario,
        productos: productos.map(row => ({
            id: numero(row.idProd), nombre: row.nombre || 'Producto eliminado (#' + row.idProd + ')',
            foto: row.foto || null, categoria: row.categoria || 'Sin categoría',
            conteos: Object.fromEntries(EVENTOS_PRODUCTO.map(tipo => [tipo, numero(row[tipo])]))
        })),
        zonas: {
            filas: filasZonas.map(z => ({ ...z, porcentaje: media(z.consultas * 100, asociaciones) || 0 })),
            asociaciones, consultas, consultasSinUbicacion: sinUbicacion, consultasConUbicacion: consultas - sinUbicacion
        }
    };
}

async function obtenerPanel(inicio, fin) {
    const periodo = periodoValido(inicio, fin);
    const replacements = { eventos: EVENTOS, eventosProducto: EVENTOS_PRODUCTO,
        inicio: inicio + ' 00:00:00', desde: periodo.anterior.inicio + ' 00:00:00',
        hasta: sumarDias(fin, 1) + ' 00:00:00' };
    const columnas = EVENTOS.map(tipo => "SUM(CASE WHEN d.nombre = '" + tipo + "' THEN 1 ELSE 0 END) AS " + tipo).join(',\n');
    const usuario = "NULLIF(TRIM(d.id_usuario), '')";
    const tiempoValido = "d.nombre = 'activo' AND d.tiempo_uso IS NOT NULL AND d.tiempo_uso >= 0";
    const periodoSql = "CASE WHEN d.fecha >= :inicio THEN 'actual' ELSE 'anterior' END";
    const duraciones = `
        SUM(CASE WHEN ${tiempoValido} THEN 1 ELSE 0 END) AS "tramosConDuracion",
        SUM(CASE WHEN ${tiempoValido} THEN d.tiempo_uso ELSE 0 END) AS "segundosTotales",
        SUM(CASE WHEN ${tiempoValido} AND ${usuario} IS NOT NULL THEN d.tiempo_uso ELSE 0 END) AS "segundosIdentificados"`;
    const vigente = 'e."idProd" = d."idProd" AND (e.fecha_ini IS NULL OR e.fecha_ini <= d.fecha) AND (e.fecha_fin IS NULL OR d.fecha < e.fecha_fin)';
    const queries = [
        `SELECT ${periodoSql} AS periodo, ${columnas}, COUNT(DISTINCT ${usuario}) AS usuarios, ${duraciones}
         FROM datos_contadores d WHERE d.nombre IN (:eventos) AND d.fecha >= :desde AND d.fecha < :hasta
         GROUP BY periodo`,
        `SELECT ${periodoSql} AS periodo, TO_CHAR(d.fecha, 'YYYY-MM-DD') AS fecha, ${columnas},
          COUNT(DISTINCT ${usuario}) AS usuarios,
          COUNT(DISTINCT CASE WHEN ${tiempoValido} THEN ${usuario} END) AS "usuariosConTiempo"
         FROM datos_contadores d WHERE d.nombre IN (:eventos) AND d.fecha >= :desde AND d.fecha < :hasta
         GROUP BY periodo, TO_CHAR(d.fecha, 'YYYY-MM-DD') ORDER BY fecha`,
        `SELECT d."idProd", p.nombre, p.foto, p.categoria, ${columnas}
         FROM datos_contadores d LEFT JOIN productos p ON p.id = d."idProd"
         WHERE d.nombre IN (:eventosProducto) AND d."idProd" > 0 AND d.fecha >= :inicio AND d.fecha < :hasta
         GROUP BY d."idProd", p.nombre, p.foto, p.categoria ORDER BY d."idProd"`,
        `SELECT TRIM(z.referencia) AS referencia, COUNT(DISTINCT d.id) AS consultas
         FROM datos_contadores d JOIN en_ubicacion e ON ${vigente}
         JOIN ubicaciones z ON z.id = e."idUbi" AND TRIM(z.referencia) <> ''
         WHERE d.nombre IN ('buscado', 'localizado') AND d.fecha >= :inicio AND d.fecha < :hasta
         GROUP BY TRIM(z.referencia) ORDER BY consultas DESC, referencia ASC`,
        `SELECT COUNT(*) AS "sinUbicacion" FROM datos_contadores d
         WHERE d.nombre IN ('buscado', 'localizado') AND d.fecha >= :inicio AND d.fecha < :hasta
         AND NOT EXISTS (SELECT 1 FROM en_ubicacion e JOIN ubicaciones z ON z.id = e."idUbi"
           WHERE ${vigente} AND TRIM(z.referencia) <> '')`
    ];
    // Una misma instantánea para que totales, rankings y zonas sean coherentes durante una carga.
    return sequelize.transaction({ isolationLevel: Transaction.ISOLATION_LEVELS.REPEATABLE_READ }, async transaction => {
        const rows = [];
        for (const sql of queries) rows.push(await sequelize.query(sql, { replacements, type: QueryTypes.SELECT, transaction }));
        return construirPanel(periodo, ...rows);
    });
}

module.exports = { EVENTOS, EVENTOS_PRODUCTO, periodoValido, comparacion, construirPanel, obtenerPanel };