const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const HospitalBloodBankInventory = sequelize.define('HospitalBloodBankInventory', {
    UnitType: {
        type: Sequelize.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'), allowNull: false
    }, Quantity: {
        type: Sequelize.INTEGER, allowNull: false, defaultValue: 0
    }
});

module.exports = HospitalBloodBankInventory;