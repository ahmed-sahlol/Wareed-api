const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const BloodUint = sequelize.define('BloodUint', {
    Unitid: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, BloodType: {
        type: Sequelize.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'), allowNull: false
    }, Status: {
        type: Sequelize.ENUM('available', 'used', 'expired'), allowNull: false, defaultValue: 'available'
    }, ExpiryDate: {
        type: Sequelize.DATEONLY, allowNull: true
    }, CollectionDate: {
        type: Sequelize.DATEONLY, allowNull: true
    }
});

module.exports = BloodUint;