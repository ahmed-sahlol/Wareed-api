const express = require('express');
const bodyparser = require('body-parser');
const cors = require('cors');
const sequelize = require('./config/database');
const Donor = require('./models/Donor');
const DonationRequest = require('./models/DonationRequest');
const BloodBank = require('./models/BloodBank');

const app = express();

app.use(cors());
app.use(bodyparser.urlencoded({extended: false}));

Donor.hasMany(DonationRequest, {foreignKey: 'Donorid'});
DonationRequest.belongsTo(Donor, {foreignKey: 'Donorid'});

sequelize.sync({force: true})
    .then(result => {
        console.log("database is worked");
        app.listen(3000, () => {
            console.log("server is on");
        });
    }).catch(err => {
    console.log(err);
});

