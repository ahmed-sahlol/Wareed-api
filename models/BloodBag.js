const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const BloodBag = sequelize.define('BloodBags', {
    Bag_Serial: {type: Sequelize.STRING, allowNull: false, primaryKey: true, field: 'BagSerial'},
    Donor_ID: {type: Sequelize.INTEGER, allowNull: false, field: 'DonorId'},
    Bank_ID: {type: Sequelize.INTEGER, allowNull: false, field: 'BankId'},
    Blood_Group: {type: Sequelize.STRING, allowNull: false, field: 'BloodGroup'},
    Component_Type: {type: Sequelize.STRING, allowNull: false, field: 'ComponentType'},
    Collection_Date: {type: Sequelize.DATEONLY, allowNull: false, field: 'CollectionDate'},
    Expiry_Date: {type: Sequelize.DATEONLY, allowNull: false, field: 'ExpiryDate'},
    Status: {type: Sequelize.STRING, allowNull: false},
    Visit_ID: {type: Sequelize.INTEGER, allowNull: true, field: 'PatientVisitId'},
    ParentBagSerial: {type: Sequelize.STRING, allowNull: true}
}, {tableName: 'BloodBags', timestamps: false});

module.exports = BloodBag;