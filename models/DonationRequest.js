const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const DonationRequset = sequelize.define('DonationRequset', {
    Requsetid: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, Date: {
        type: Sequelize.DATEONLY, allowNull: true
    }, Status: {
        type: Sequelize.ENUM('pending', 'approved', 'rejected'), allowNull: false, defaultValue: 'pending'
    }, Diseases: {
        type: Sequelize.STRING, allowNull: true
    }, ChronicDiseases: {
        type: Sequelize.STRING, allowNull: true
    }
});

module.exports = DonationRequset;