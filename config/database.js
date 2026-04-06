const Sequelize = require('sequelize');

const sequelize = new Sequelize('warid_db', 'root', '12345678', {
    dialect: 'mysql', host: 'localhost'
});
module.exports = sequelize;
