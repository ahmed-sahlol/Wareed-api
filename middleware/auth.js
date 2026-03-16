const jwt = require('jsonwebtoken');
const SECRET = 'warid_secret';

const auth = (req, res, next) => {
    try {
        const token = req.headers.authorization;
        if (!token) return res.status(401).json({message: 'مش مسجل دخول!'});
        const decoded = jwt.verify(token, SECRET);
        req.donor = decoded;
        next();
    } catch (err) {
        res.status(401).json({message: 'Token غلط!'});
    }
};

module.exports = auth;