const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const BloodBank = sequelize.define('BloodBanks', {
    Bank_ID: {type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, field: 'Id'},
    Bank_Name: {type: Sequelize.STRING, allowNull: false, field: 'Name'},
    Location: {type: Sequelize.STRING, allowNull: false},
    Phone: {type: Sequelize.STRING, allowNull: false},
    Email: {type: Sequelize.STRING, allowNull: false, unique: true},
    Password: {type: Sequelize.STRING, allowNull: false},
    Governorate: {type: Sequelize.STRING, allowNull: false},
    Username: {type: Sequelize.STRING, allowNull: false},
    Type: {type: Sequelize.INTEGER, allowNull: false, defaultValue: 0},
    // IsEmergency: {type: Sequelize.BOOLEAN, allowNull: true, defaultValue: false}
}, {tableName: 'BloodBanks', timestamps: false});

module.exports = BloodBank;