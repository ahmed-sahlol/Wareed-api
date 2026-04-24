const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const BloodBank = sequelize.define('BLOOD_BANKS', {
    Bank_ID: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    Bank_Name: {type: Sequelize.STRING, allowNull: false},
    Location: {type: Sequelize.STRING, allowNull: false},
    Phone: {type: Sequelize.STRING, allowNull: true},
    Email: {type: Sequelize.STRING, allowNull: false, unique: true},
    Password: {type: Sequelize.STRING, allowNull: false},
    IsEmergency: {type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false}
}, {tableName: 'BLOOD_BANKS', timestamps: false});

module.exports = BloodBank;