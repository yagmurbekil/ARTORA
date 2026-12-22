const { Category, Artwork, User, Note } = require("../models");

exports.homePage = async (req, res, next) => {
    try {
        const published = { isPublished: true };
        const [categories, artworkCount, artistCount, latest, notes, noteCount] = await Promise.all([
            Category.findAll({ order: [["name", "ASC"]] }),
            Artwork.count({ where: published }),
            Artwork.count({ where: published, distinct: true, col: "userId" }),
            Artwork.findAll({
                where: published,
                include: [
                    { model: User, attributes: ["name", "surname", "slug"] },
                    { model: Category, attributes: ["name", "slug"] }
                ],
                order: [["createdAt", "DESC"]],
                limit: 8
            }),
            Note.findAll({ order: [["createdAt", "DESC"]], limit: 6 }),
            Note.count()
        ]);

        res.render("public/home", {
            title: "Ana Sayfa",
            categories,
            artworkCount,
            artistCount,
            latest,
            notes,
            noteCount,
            noteError: req.query.note === "error"
        });
    } catch (err) {
        next(err);
    }
};
