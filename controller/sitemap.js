const { Announcement, Artwork, Category, User } = require("../models");

exports.page = async (req, res, next) => {
    try {
        const [news, categories, artworks, artists] = await Promise.all([
            Announcement.findAll({
                attributes: ["title", "slug"],
                where: { isPublished: true },
                order: [["createdAt", "DESC"]]
            }),
            Category.findAll({ attributes: ["name", "slug"], order: [["name", "ASC"]] }),
            Artwork.findAll({
                attributes: ["title", "slug"],
                where: { isPublished: true },
                order: [["title", "ASC"]]
            }),
            User.findAll({
                attributes: ["id", "name", "surname", "slug"],
                include: { model: Artwork, attributes: ["id"], where: { isPublished: true } },
                order: [["name", "ASC"]]
            })
        ]);
        res.render("public/sitemap", { title: "Site haritası", news, categories, artworks, artists });
    } catch (err) {
        next(err);
    }
};
