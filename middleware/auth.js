const jwt = require('jsonwebtoken');
const env = require('../config/env');

const auth = (req, res, next) => {
    try {
        const header = req.headers.authorization;
        if (!header) return res.status(401).json({message: 'مش مسجل دخول!'});
        const token = header.startsWith('Bearer ') ? header.slice(7) : header;
        const decoded = jwt.verify(token, env.JWT_SECRET);
        req.donor = decoded;
        next();
    } catch (err) {
        res.status(401).json({message: 'Token غلط!'});
    }
};

module.exports = auth;
