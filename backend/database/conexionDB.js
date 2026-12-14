require('../config/entorno');
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(process.env.BD, process.env.USERBD || 'root', process.env.PWDBD, {
    host: process.env.HOSTBD || '127.0.0.1',
    dialect: 'mysql',
    logging: false, // Las consultas incluyen correos y contraseñas cifradas.
    port: process.env.PORTBD,
});

module.exports = sequelize;
