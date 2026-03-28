const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const BloodBag = sequelize.define('BLOOD_BAGS', {
    Bag_Serial: {
        type: Sequelize.STRING, allowNull: false, primaryKey: true
    }, Donor_ID: {
        type: Sequelize.INTEGER, allowNull: false
    }, Bank_ID: {
        type: Sequelize.INTEGER, allowNull: false
    }, Visit_ID: {
        type: Sequelize.INTEGER, allowNull: false
    }, Blood_Group: {
        type: Sequelize.STRING, allowNull: false
    }, Component_Type: {
        type: Sequelize.STRING, allowNull: false
    }, Collection_Date: {
        type: Sequelize.DATEONLY, allowNull: false
    }, Expiry_Date: {
        type: Sequelize.DATEONLY, allowNull: false
    }, Status: {
        type: Sequelize.STRING, allowNull: false
    }
}, {tableName: 'BLOOD_BAGS', timestamps: false});

module.exports = BloodBag;