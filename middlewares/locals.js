const { User, Role } = require("../models");

module.exports = async (req, res, next) => {
    res.locals.currentUser = null;
    res.locals.role = null;
    res.locals.cartCount = (req.session.cart || []).length;

    if (!req.session.userId) return next();

    try {
        const user = await User.findByPk(req.session.userId, {
            attributes: ["id", "name", "surname", "slug"],
            include: { model: Role, attributes: ["name"] }
        });

        if (!user) {
            return req.session.regenerate(err => next(err));
        }

        req.session.role = user.role.name;
        res.locals.currentUser = user;
        res.locals.role = user.role.name;
        next();
    } catch (err) {
        next(err);
    }
};