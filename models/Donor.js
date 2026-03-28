const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const Donor = sequelize.define('DONORS', {
    Donor_ID: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, National_ID: {
        type: Sequelize.STRING, allowNull: false, unique: true
    }, Full_Name: {
        type: Sequelize.STRING, allowNull: false
    }, Gender: {
        type: Sequelize.STRING, allowNull: false
    }, Birth_Date: {
        type: Sequelize.DATEONLY, allowNull: false
    }, Phone: {
        type: Sequelize.STRING, allowNull: false
    }, Email: {
        type: Sequelize.STRING, allowNull: false
    }, Blood_Group: {
        type: Sequelize.STRING, allowNull: true
    }, Is_Healthy: {
        type: Sequelize.BOOLEAN, allowNull: true
    }, Last_Donation_Date: {
        type: Sequelize.DATEONLY, allowNull: true
    }, Bank_ID: {
        type: Sequelize.INTEGER, allowNull: true
    }, Governorate: {
        type: Sequelize.STRING, allowNull: false
    }
}, {tableName: 'DONORS', timestamps: false});

module.exports = Donor;