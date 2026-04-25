const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const Notification = sequelize.define('Notifications', {
    Notification_ID: {type: Sequelize.INTEGER, autoIncrement: true, allowNull: false, primaryKey: true},
    Donor_ID: {type: Sequelize.INTEGER, allowNull: false},
    Request_ID: {type: Sequelize.INTEGER, allowNull: true, field: 'Request_ID'},
    Message: {type: Sequelize.STRING, allowNull: false},
    IsRead: {type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false},
    CreatedAt: {type: Sequelize.DATE, allowNull: true}
}, {tableName: 'Notifications', timestamps: false});

module.exports = Notification;