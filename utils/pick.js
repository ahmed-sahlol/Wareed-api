const pick = (source, fields) => {
    const result = {};
    for (const field of fields) {
        if (source && source[field] !== undefined) result[field] = source[field];
    }
    return result;
};

module.exports = {pick};
