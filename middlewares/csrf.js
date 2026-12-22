const { csrfSync } = require("csrf-sync");

const { generateToken, csrfSynchronisedProtection } = csrfSync({
    getTokenFromRequest: (req) => req.body?._csrf || req.query._csrf
});

const tokenToViews = (req, res, next) => {
    res.locals.csrfToken = generateToken(req);
    next();
};

module.exports = [tokenToViews, csrfSynchronisedProtection]; 