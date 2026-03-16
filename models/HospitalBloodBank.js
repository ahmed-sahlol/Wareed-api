const Sequelize = require('sequelize');
const sequelize = require('../config/database');
const HospitalBloodBank = sequelize.define('HospitalBloodBank', {
    Bankid: {
        type: Sequelize.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true
    }, Name: {
        type: Sequelize.STRING, allowNull: false
    }, Branch: {
        type: Sequelize.STRING, allowNull: false
    }, Location: {
        type: Sequelize.STRING, allowNull: false
    }
});
module.exports = HospitalBloodBank;