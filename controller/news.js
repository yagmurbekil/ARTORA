const { Announcement, User } = require("../models");

exports.list = async (req, res, next) => {
    try {
        const news = await Announcement.findAll({
            where: { isPublished: true },
            order: [["createdAt", "DESC"]]
        });
        res.render("public/news", { title: "Haberler", news });
    } catch (err) {
        next(err);
    }
};

exports.detail = async (req, res, next) => {
    try {
        const item = await Announcement.findOne({
            where: { slug: req.params.slug, isPublished: true },
            include: { model: User, attributes: ["name", "surname"] }
        });
        if (!item) return next();

        res.render("public/news-detail", { title: item.title, item });
    } catch (err) {
        next(err);
    }
};
