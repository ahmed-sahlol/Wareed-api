const sendError = (res, err) => {
    console.error(err);
    res.status(500).json({message: 'حصل خطأ في السيرفر!'});
};

module.exports = {sendError};
