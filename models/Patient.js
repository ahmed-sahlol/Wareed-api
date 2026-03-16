const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const Patient = sequelize.define('Patient', {
    Patientid: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, NationalId: {
        type: Sequelize.STRING, allowNull: false, unique: true
    }, FirstName: {
        type: Sequelize.STRING, allowNull: false
    }, SecondName: {
        type: Sequelize.STRING, allowNull: false
    }, ThirdName: {
        type: Sequelize.STRING, allowNull: false
    }, Type: {
        type: Sequelize.ENUM('urgent', 'normal'), allowNull: false, defaultValue: 'normal'
    }, Age: {
        type: Sequelize.INTEGER, allowNull: false
    }, Gender: {
        type: Sequelize.ENUM('male', 'female'), allowNull: false
    }, BloodType: {
        type: Sequelize.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'), allowNull: false
    }, BloodQuantity: {
        type: Sequelize.FLOAT, allowNull: true
    }, ChronicDiseases: {
        type: Sequelize.STRING, allowNull: true
    }, PhoneNumber: {
        type: Sequelize.STRING, allowNull: false
    }, Country: {
        type: Sequelize.STRING, allowNull: true
    }, Governorate: {
        type: Sequelize.STRING, allowNull: true
    }, Street: {
        type: Sequelize.STRING, allowNull: true
    }
});

module.exports = Patient;