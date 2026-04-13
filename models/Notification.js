const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const Notification = sequelize.define('NOTIFICATIONS', {
    Notification_ID: {
        type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true
    }, Donor_ID: {
        type: Sequelize.INTEGER, allowNull: false
    }, Message: {
        type: Sequelize.STRING, allowNull: false
    }, IsRead: {
        type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false
    }, Status: {
        type: Sequelize.STRING, allowNull: false, defaultValue: 'pending'
    }
}, {tableName: 'NOTIFICATIONS', timestamps: true});

module.exports = Notification;