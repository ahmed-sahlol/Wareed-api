const crypto = require('crypto');
const env = require('../config/env');

const serviceKey = (req, res, next) => {
    const provided = Buffer.from(String(req.headers['x-api-key'] || ''));
    const expected = Buffer.from(env.SERVICE_API_KEY);
    if (provided.length !== expected.length || !crypto.timingSafeEqual(provided, expected)) {
        return res.status(401).json({message: 'مفتاح الخدمة غلط!'});
    }
    next();
};

module.exports = serviceKey;
