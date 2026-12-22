const { Note, User } = require("../models");

const colors = ["yellow", "white", "pink"];

exports.add = async (req, res, next) => {
    try {
        const text = String(req.body.text || "").trim();
        if (!text || text.length > 90) return res.redirect("/?note=error#atelier");

        const user = res.locals.currentUser;
        await Note.create({
            text,
            author: `${user.name} ${user.surname}`,
            color: colors.includes(req.body.color) ? req.body.color : "yellow",
            userId: user.id
        });
        res.redirect("/#atelier");
    } catch (err) {
        next(err);
    }
};


exports.adminList = async (req, res, next) => {
    try {
        const notes = await Note.findAll({
            include: { model: User, attributes: ["email"] },
            order: [["createdAt", "DESC"]]
        });
        res.render("admin/notes/index", {
            title: "Ziyaretçi notları",
            notes,
            message: req.query.deleted ? "Not kaldırıldı." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.adminRemove = async (req, res, next) => {
    try {
        const note = await Note.findByPk(req.params.id);
        if (!note) return next();

        await note.destroy();
        res.redirect(req.body.from === "home" ? "/#atelier" : "/admin/notes?deleted=1");
    } catch (err) {
        next(err);
    }
};
