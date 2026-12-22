const {rateLimit} = require('express-rate-limit');

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: {message: 'محاولات كتير، حاول تاني بعد شوية!'}
});

module.exports = {authLimiter};
