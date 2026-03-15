const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const Donor = sequelize.define('Donor', {
    Donorid: {
        type: Sequelize.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true
    }, Nationalid: {
        type: Sequelize.STRING, allowNull: false, unique: true
    }, Name: {
        type: Sequelize.STRING, allowNull: false
    }, Age: {
        type: Sequelize.INTEGER, allowNull: false
    }, PhoneNumber: {
        type: Sequelize.STRING, allowNull: false
    }, Gender: {
        type: Sequelize.ENUM('male', 'female'), allowNull: false
    }, LastDonationDate: {
        type: Sequelize.DATEONLY, allowNull: true
    }, BloodType: {
        type: Sequelize.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'), allowNull: false
    }, HealthStatus: {
        type: Sequelize.STRING, allowNull: true
    }, Country: {
        type: Sequelize.STRING, allowNull: true
    }, Governorate: {
        type: Sequelize.STRING, allowNull: true
    }, Street: {
        type: Sequelize.STRING, allowNull: true
    }
});
module.exports = Donor;