const { User, Role } = require("../models");

exports.list = async (req, res, next) => {
    try {
        const users = await User.findAll({
            attributes: ["id", "name", "surname", "email", "createdAt"],
            include: { model: Role, attributes: ["name"] },
            order: [["createdAt", "DESC"]]
        });
        res.render("admin/users/index", {
            title: "Kullanıcılar",
            users,
            message: req.query.saved ? "Rol değiştirildi." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.changeRole = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.params.id);
        const role = await Role.findOne({ where: { name: req.body.role || "" } });

        if (!user || !role || user.id === req.session.userId) return next();

        await user.update({ roleId: role.id });
        res.redirect("/admin/users?saved=1");
    } catch (err) {
        next(err);
    }
};
