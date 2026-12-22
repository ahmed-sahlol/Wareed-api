const {Sequelize} = require('sequelize');
const env = require('./env');

const sequelize = new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
    host: env.DB_HOST, dialect: 'mssql', dialectOptions: {
        options: {
            encrypt: true, trustServerCertificate: env.DB_TRUST_SERVER_CERTIFICATE
        }
    }, logging: false
});

module.exports = sequelize;
