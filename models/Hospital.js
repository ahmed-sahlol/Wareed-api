const Sequelize = require('sequelize');
const sequelize = require('../config/database');
const Hospital = sequelize.define('Hospital', {
    Hospitalid: {
        type: Sequelize.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true
    }, Name: {
        type: Sequelize.STRING, allowNull: false
    }, Country: {
        type: Sequelize.STRING, allowNull: false
    }, Governorate: {
        type: Sequelize.STRING, allowNull: false
    }, Street: {
        type: Sequelize.STRING, allowNull: false
    }, Email: {
        type: Sequelize.STRING, allowNull: false
    }, PhoneNumber: {
        type: Sequelize.STRING, allowNull: false
    }
});
module.exports = Hospital;