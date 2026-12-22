const express = require('express');
const bodyparser = require('body-parser');
const cors = require('cors');
const env = require('./config/env');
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

BloodBank.hasMany(Donor, {foreignKey: 'Bank_ID', constraints: false});
Donor.belongsTo(BloodBank, {foreignKey: 'Bank_ID', constraints: false});
Donor.hasMany(DonationRequest, {foreignKey: 'Donor_ID', constraints: false});
DonationRequest.belongsTo(Donor, {foreignKey: 'Donor_ID', constraints: false});
BloodBank.hasMany(DonationRequest, {foreignKey: 'Bank_ID', constraints: false});
DonationRequest.belongsTo(BloodBank, {foreignKey: 'Bank_ID', constraints: false});
Donor.hasMany(BloodBag, {foreignKey: 'Donor_ID', constraints: false});
BloodBag.belongsTo(Donor, {foreignKey: 'Donor_ID', constraints: false});
BloodBank.hasMany(BloodBag, {foreignKey: 'Bank_ID', constraints: false});
BloodBag.belongsTo(BloodBank, {foreignKey: 'Bank_ID', constraints: false});
Donor.hasMany(Notification, {foreignKey: 'Donor_ID', constraints: false});
Notification.belongsTo(Donor, {foreignKey: 'Donor_ID', constraints: false});
BloodBank.hasMany(InventorySummary, {foreignKey: 'Bank_ID', constraints: false});
InventorySummary.belongsTo(BloodBank, {foreignKey: 'Bank_ID', constraints: false});

app.use('/auth', authRoutes);
app.use('/donors', donorRoutes);
app.use('/profile', profileRoutes);
app.use('/bloodbanks', bloodBankRoutes);
app.use('/donation-requests', donationRequestRoutes);
app.use('/notifications', notificationRoutes);

if (require.main === module) {
    sequelize.authenticate()
        .then(() => {
            console.log('Database connected');
            app.listen(env.PORT, () => {
                console.log(`Server running on port ${env.PORT}`);
            });
        }).catch(err => {
        console.error(err);
    });
}

module.exports = app;