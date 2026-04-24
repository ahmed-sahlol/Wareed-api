const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const BloodBank = sequelize.define('BloodBanks', {
    Bank_ID: {type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, field: 'Id'},
    Bank_Name: {type: Sequelize.STRING, allowNull: false, field: 'Name'},
    Location: {type: Sequelize.STRING, allowNull: false},
    Phone: {type: Sequelize.STRING, allowNull: true},
    Email: {type: Sequelize.STRING, allowNull: false, unique: true},
    Password: {type: Sequelize.STRING, allowNull: false},
    Governorate: {type: Sequelize.STRING, allowNull: true},
    Username: {type: Sequelize.STRING, allowNull: true},
    IsEmergency: {type: Sequelize.BOOLEAN, allowNull: true, defaultValue: false}
}, {tableName: 'BloodBanks', timestamps: false});

module.exports = BloodBank;