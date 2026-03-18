const express = require('express');
const bodyparser = require('body-parser');
const cors = require('cors');
const sequelize = require('./config/database');

const Donor = require('./models/Donor');
const DonationRequest = require('./models/DonationRequest');
const BloodBank = require('./models/BloodBank');
const BloodUnit = require('./models/BloodUnit');
const Hospital = require('./models/Hospital');
const HospitalBloodBank = require('./models/HospitalBloodBank');
const Patient = require('./models/Patient');
const HospitalBloodBankInventory = require('./models/HospitalBloodBankInventory');

const authRoutes = require('./routes/auth');
const donorRoutes = require('./routes/donor');
const profileRoutes = require('./routes/profile');

const app = express();
app.use(express.json());
app.use(cors());
app.use(bodyparser.urlencoded({extended: false}));

Donor.hasMany(DonationRequest, {foreignKey: 'Donorid'});
DonationRequest.belongsTo(Donor, {foreignKey: 'Donorid'});

BloodBank.hasMany(BloodUnit, {foreignKey: 'Bankid'});
BloodUnit.belongsTo(BloodBank, {foreignKey: 'Bankid'});

Hospital.hasMany(HospitalBloodBank, {foreignKey: 'Hospitalid'});
HospitalBloodBank.belongsTo(Hospital, {foreignKey: 'Hospitalid'});

Patient.belongsToMany(HospitalBloodBank, {through: 'PatientBloodBank', foreignKey: 'Patientid'});
HospitalBloodBank.belongsToMany(Patient, {through: 'PatientBloodBank', foreignKey: 'Bankid'});

HospitalBloodBank.hasOne(HospitalBloodBankInventory, {foreignKey: 'Bankid'});
HospitalBloodBankInventory.belongsTo(HospitalBloodBank, {foreignKey: 'Bankid'});


app.use('/auth', authRoutes);
app.use('/donors', donorRoutes);
app.use('/profile', profileRoutes);

sequelize.sync({force: false})
    .then(result => {
        console.log("database is worked");
        app.listen(3000, () => {
            console.log("server is on");
        });
    }).catch(err => {
    console.log(err);
});

