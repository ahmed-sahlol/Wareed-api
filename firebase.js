const admin = require('firebase-admin');
const fs = require('fs');
const env = require('./config/env');

let initialized = false;

const getAdmin = () => {
    if (initialized) return admin;
    let serviceAccount;
    if (env.FIREBASE_SERVICE_ACCOUNT) {
        serviceAccount = JSON.parse(env.FIREBASE_SERVICE_ACCOUNT);
    } else if (env.FIREBASE_SERVICE_ACCOUNT_PATH) {
        serviceAccount = JSON.parse(fs.readFileSync(env.FIREBASE_SERVICE_ACCOUNT_PATH, 'utf8'));
    } else {
        throw new Error('Firebase is not configured');
    }
    admin.initializeApp({credential: admin.credential.cert(serviceAccount)});
    initialized = true;
    return admin;
};

module.exports = {getAdmin};