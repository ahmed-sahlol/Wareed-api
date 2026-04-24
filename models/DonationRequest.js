const Sequelize = require('sequelize');
const sequelize = require('../config/database');

const DonationRequest = sequelize.define('DonationRequests', {
    Request_ID: {type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, field: 'Id'},
    Donor_ID: {type: Sequelize.INTEGER, allowNull: false, field: 'DonorId'},
    Bank_ID: {type: Sequelize.INTEGER, allowNull: false, field: 'BankId'},
    Request_Date: {type: Sequelize.DATE, allowNull: false, field: 'RequestDate'},
    Status: {type: Sequelize.INTEGER, allowNull: false, defaultValue: 'pending'},
    Anemia_Status: {type: Sequelize.BOOLEAN, allowNull: true, field: 'HasAnemia'},
    ChronicDiseases: {type: Sequelize.BOOLEAN, allowNull: true, field: 'HasChronicDiseases'},
    Weight: {type: Sequelize.BOOLEAN, allowNull: true, field: 'IsWeightUnder50'},
    RejectionReason: {type: Sequelize.STRING, allowNull: true},
    Donation_Type: {type: Sequelize.STRING, allowNull: true, field: 'Type'},
    Blood_Group: {type: Sequelize.STRING, allowNull: true},
    Medications: {type: Sequelize.STRING, allowNull: true},
    Request_Origin: {type: Sequelize.STRING, allowNull: true}
}, {tableName: 'DonationRequests', timestamps: false});

module.exports = DonationRequest;