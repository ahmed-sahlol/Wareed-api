const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const InventorySummary = sequelize.define('InventorySummaries', {
    Inventory_ID: {type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true, field: 'Id'},
    Bank_ID: {type: Sequelize.INTEGER, allowNull: false, field: 'BankId'},
    Blood_Group: {type: Sequelize.INTEGER, allowNull: false, field: 'BloodGroup'},
    Component_Type: {type: Sequelize.STRING, allowNull: false, field: 'ComponentType'},
    Current_Count: {type: Sequelize.INTEGER, allowNull: false, field: 'CurrentCount'},
    Alert_Threshold: {type: Sequelize.INTEGER, allowNull: false, field: 'AlertThreshold'},
    Min_Threshold: {type: Sequelize.INTEGER, allowNull: false, field: 'MinThreshold'}
}, {tableName: 'InventorySummaries', timestamps: false});

module.exports = InventorySummary;