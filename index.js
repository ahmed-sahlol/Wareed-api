const express = require('express');
const bodyparser = require('body-parser');
const cors = require('cors');
const sequelize = require('./config/database');

const Donor = require('./models/Donor');
const BloodBank = require('./models/BloodBank');
const DonationRequest = require('./models/DonationRequest');
const BloodBag = require('./models/BloodBag');
const InventorySummary = require('./models/InventorySummary');
const PatientVisit = require('./models/PatientVisit');
const Notification = require('./models/Notification');

const authRoutes = require('./routes/auth');
const donorRoutes = require('./routes/donor');
const profileRoutes = require('./routes/profile');
const donationRequestRoutes = require('./routes/donationRequest');
const bloodBankRoutes = require('./routes/bloodBank');
const notificationRoutes = require('./routes/notification');

const app = express();
app.use(express.json());
app.use(cors());
app.use(bodyparser.urlencoded({extended: false}));

BloodBank.hasMany(Donor, {foreignKey: 'Bank_ID'});
Donor.belongsTo(BloodBank, {foreignKey: 'Bank_ID'});
Donor.hasMany(DonationRequest, {foreignKey: 'Donor_ID'});
DonationRequest.belongsTo(Donor, {foreignKey: 'Donor_ID'});
BloodBank.hasMany(DonationRequest, {foreignKey: 'Bank_ID'});
DonationRequest.belongsTo(BloodBank, {foreignKey: 'Bank_ID'});
Donor.hasMany(BloodBag, {foreignKey: 'Donor_ID'});
BloodBag.belongsTo(Donor, {foreignKey: 'Donor_ID'});
BloodBank.hasMany(BloodBag, {foreignKey: 'Bank_ID'});
BloodBag.belongsTo(BloodBank, {foreignKey: 'Bank_ID'});
BloodBank.hasMany(InventorySummary, {foreignKey: 'Bank_ID'});
InventorySummary.belongsTo(BloodBank, {foreignKey: 'Bank_ID'});
BloodBank.hasMany(PatientVisit, {foreignKey: 'Bank_ID'});
PatientVisit.belongsTo(BloodBank, {foreignKey: 'Bank_ID'});
PatientVisit.hasMany(BloodBag, {foreignKey: 'Visit_ID'});
BloodBag.belongsTo(PatientVisit, {foreignKey: 'Visit_ID'});
Donor.hasMany(Notification, { foreignKey: 'Donor_ID' });
Notification.belongsTo(Donor, { foreignKey: 'Donor_ID' });

app.use('/auth', authRoutes);
app.use('/donors', donorRoutes);
app.use('/profile', profileRoutes);
app.use('/bloodbanks', bloodBankRoutes);
app.use('/donation-requests', donationRequestRoutes);
app.use('/notifications', notificationRoutes);

sequelize.sync({force: true})
    .then(result => {
        console.log("database is worked");
        app.listen(3000, () => {
            console.log("server is on");
        });
    }).catch(err => {
    console.log(err);
});
