const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const Donor = sequelize.define('Donors', {
    Donor_ID: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true, field: 'Id'
    }, National_ID: {
        type: Sequelize.STRING, allowNull: false, unique: true, field: 'NationalId'
    }, Full_Name: {
        type: Sequelize.STRING, allowNull: false, field: 'FullName'
    }, Gender: {
        type: Sequelize.STRING, allowNull: false
    }, Birth_Date: {
        type: Sequelize.DATEONLY, allowNull: false, field: 'BirthDate'
    }, Phone: {
        type: Sequelize.STRING, allowNull: false
    }, Email: {
        type: Sequelize.STRING, allowNull: true
    }, Blood_Group: {
        type: Sequelize.STRING, allowNull: true, field: 'BloodGroup'
    }, Is_Healthy: {
        type: Sequelize.BOOLEAN, allowNull: true, field: 'IsHealthy'
    }, Last_Donation_Date: {
        type: Sequelize.DATEONLY, allowNull: true, field: 'LastDonationDate'
    }, Bank_ID: {
        type: Sequelize.INTEGER, allowNull: true, field: 'BankId'
    }, Governorate: {
        type: Sequelize.STRING, allowNull: true, field: 'Governorate'
    }, BlockReason: {
        type: Sequelize.STRING, allowNull: true
    }, IsBlocked: {
        type: Sequelize.BOOLEAN, allowNull: true, defaultValue: false
    }
}, {tableName: 'Donors', timestamps: false});

module.exports = Donor;