const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const BloodBank = sequelize.define('BloodBank', {
    Bankid: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, Name: {
        type: Sequelize.STRING, allowNull: false
    }, Capacity: {
        type: Sequelize.INTEGER
    }, Governorate: {
        type: Sequelize.STRING, allowNull: true
    }, Street: {
        type: Sequelize.STRING, allowNull: true
    }
});

module.exports = BloodBank;