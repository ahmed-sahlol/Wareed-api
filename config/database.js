const {Sequelize} = require('sequelize');

const sequelize = new Sequelize('db47707', 'db47707', '5x+Xb!S9E4%t', {
    host: 'db47707.public.databaseasp.net', dialect: 'mssql', dialectOptions: {
        options: {
            encrypt: true, trustServerCertificate: true
        }
    }, logging: false
});

module.exports = sequelize;
