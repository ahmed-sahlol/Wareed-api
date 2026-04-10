const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const DonationRequest = sequelize.define('DONATION_REQUESTS', {
    Request_ID: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, Donor_ID: {
        type: Sequelize.INTEGER, allowNull: false
    }, Bank_ID: {
        type: Sequelize.INTEGER, allowNull: false
    }, Request_Date: {
        type: Sequelize.DATE, allowNull: false
    }, Request_Origin: {
        type: Sequelize.STRING, allowNull: false
    }, Donation_Type: {
        type: Sequelize.STRING, allowNull: false
    }, Anemia_Status: {
        type: Sequelize.BOOLEAN, allowNull: false
    }, Status: {
        type: Sequelize.STRING, allowNull: false, defaultValue: 'pending'
    }, Weight: {
        type: Sequelize.FLOAT, allowNull: true
    }, ChronicDiseases: {
        type: Sequelize.STRING, allowNull: true
    }, Medications: {
        type: Sequelize.STRING, allowNull: true
    }, Blood_Group: {
        type: Sequelize.STRING, allowNull: true
    }
}, {tableName: 'DONATION_REQUESTS', timestamps: false});

module.exports = DonationRequest;