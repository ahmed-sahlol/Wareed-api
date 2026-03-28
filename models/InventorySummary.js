const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const InventorySummary = sequelize.define('INVENTORY_SUMMARY', {
    Inventory_ID: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, Bank_ID: {
        type: Sequelize.INTEGER, allowNull: false
    }, Blood_Group: {
        type: Sequelize.STRING, allowNull: false
    }, Component_Type: {
        type: Sequelize.STRING, allowNull: false
    }, Current_Count: {
        type: Sequelize.INTEGER, allowNull: false
    }, Alert_Threshold: {
        type: Sequelize.INTEGER, allowNull: false
    }
}, {tableName: 'INVENTORY_SUMMARY', timestamps: false});

module.exports = InventorySummary;