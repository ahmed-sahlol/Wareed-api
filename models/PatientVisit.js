const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const PatientVisit = sequelize.define('PATIENT_VISITS', {
    Visit_ID: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, Bank_ID: {
        type: Sequelize.INTEGER, allowNull: false
    }, Patient_Name: {
        type: Sequelize.STRING, allowNull: false
    }, Patient_Phone: {
        type: Sequelize.STRING, allowNull: true
    }, Patient_Blood_Type: {
        type: Sequelize.STRING, allowNull: false
    }, Case_Type: {
        type: Sequelize.STRING, allowNull: false
    }, Recipient_Name: {
        type: Sequelize.STRING, allowNull: false
    }, Visit_Date: {
        type: Sequelize.DATE, allowNull: false
    }
}, {tableName: 'PATIENT_VISITS', timestamps: false});

module.exports = PatientVisit;