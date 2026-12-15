const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');
const { errorInterno } = require('../helpers/errores');
const { generarJWT } = require('../helpers/jwt');
const { Usuario, serializeUsuario, serializarListaUsuarios } = require('../models/usuarios');

const REGISTROS_POR_PAGINA = 10;
const RONDAS_HASH = 10;

const correoOcupado = (email, idExcluido) =>
    Usuario.findOne({ where: { email, ...(idExcluido ? { id: { [Op.ne]: idExcluido } } : {}) } });

// Conserva «id» porque los clientes lo leen al crear una cuenta. La contraseña cifrada nunca sale.
const respuestaUsuario = usuario => ({ id: usuario.id, ...serializeUsuario(usuario) });

// Dos altas simultáneas con el mismo correo las resuelve el índice único de la tabla.
const responderError = (res, error, msg) => error.name === 'SequelizeUniqueConstraintError'
    ? res.status(400).json({ ok: false, msg: 'Email ya existe' })
    : errorInterno(res, error, msg);

async function guardarUsuario({ nombre, apellido, email, genero, pwd }, rol) {
    const cifrada = await bcrypt.hash(pwd, RONDAS_HASH);
    return Usuario.create({ nombre, apellido, email, genero, pwd: cifrada, rol });
}

const obtenerUsuarios = async (req, res) => {
    const desde = Math.max(0, Number.parseInt(req.query.desde, 10) || 0);
    const page = { desde, registropp: REGISTROS_POR_PAGINA };

    try {
        if (req.query.id) {
            const usuario = await Usuario.findByPk(req.query.id);
            if (!usuario) return res.json({ ok: false, msg: 'El id de usuario debe ser válido' });
            return res.json({ ok: true, msg: 'getUsuarios', usuarios: serializeUsuario(usuario), page });
        }
        const [usuarios, total] = await Promise.all([
            // Las cuentas demo son temporales y no se administran desde el panel.
            Usuario.findAll({ where: { caduca: null }, offset: desde, limit: REGISTROS_POR_PAGINA, order: [['id', 'ASC']] }),
            Usuario.count({ where: { caduca: null } }),
        ]);
        return res.json({ ok: true, msg: 'getUsuarios', usuarios: serializarListaUsuarios(usuarios), page: { ...page, total } });
    } catch (error) {
        return errorInterno(res, error, 'Error obteniendo usuarios');
    }
};

// Registro público de la app: la cuenta es siempre «usuario», aunque la petición incluya otro rol.
const registrarUsuario = async (req, res) => {
    try {
        if (await correoOcupado(req.body.email)) return res.status(400).json({ ok: false, msg: 'Email ya existe' });
        const usuario = await guardarUsuario(req.body, 'usuario');
        const token = await generarJWT(usuario.id, usuario.rol);
        return res.json({ ok: true, msg: 'crearUsuarios', usuario: respuestaUsuario(usuario), token });
    } catch (error) {
        return responderError(res, error, 'Error creando al usuario');
    }
};

// Alta desde el panel, donde un superAdmin sí elige el rol. No abre sesión en nombre de la cuenta creada.
const crearUsuarioConRol = async (req, res) => {
    try {
        if (await correoOcupado(req.body.email)) return res.status(400).json({ ok: false, msg: 'Email ya existe' });
        const usuario = await guardarUsuario(req.body, req.body.rol);
        return res.json({ ok: true, msg: 'crearUsuarios', usuario: respuestaUsuario(usuario) });
    } catch (error) {
        return responderError(res, error, 'Error creando al usuario');
    }
};

const actualizarUsuario = async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.params.id);
        if (!usuario) return res.status(404).json({ ok: false, msg: 'El usuario no existe' });

        const { email, nombre, apellido, genero, pwd, rol } = req.body;
        if (await correoOcupado(email, usuario.id)) return res.status(400).json({ ok: false, msg: 'Email ya existe' });

        await usuario.update({ nombre, apellido, email, genero, rol, pwd: await bcrypt.hash(pwd, RONDAS_HASH) });
        return res.json({ ok: true, msg: 'actualizarUsuario', usuario: respuestaUsuario(usuario) });
    } catch (error) {
        return responderError(res, error, 'Error actualizando el usuario');
    }
};

const borrarUsuario = async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(req.params.id);
        if (!usuario) return res.status(404).json({ ok: false, msg: 'El usuario no existe' });
        await usuario.destroy();
        return res.json({ ok: true, msg: 'borrarUsuario', usuario: respuestaUsuario(usuario) });
    } catch (error) {
        return errorInterno(res, error, 'Error borrando el usuario');
    }
};

module.exports = { obtenerUsuarios, registrarUsuario, crearUsuarioConRol, actualizarUsuario, borrarUsuario };
