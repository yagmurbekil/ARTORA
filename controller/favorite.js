const { User, Artwork, Category } = require("../models");

exports.list = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.session.userId);
        const artworks = await user.getFavoriteArtworks({
            where: { isPublished: true },
            include: [
                { model: User, attributes: ["name", "surname", "slug"] },
                { model: Category, attributes: ["name", "slug"] }
            ]
        });
        res.render("account/favorites", { title: "Koleksiyonum", artworks });
    } catch (err) {
        next(err);
    }
};

exports.toggle = async (req, res, next) => {
    try {
        const artwork = await Artwork.findOne({ where: { id: req.params.id, isPublished: true } });
        if (!artwork) return next();

        const userId = req.session.userId;
        if (await artwork.hasFavoritedBy(userId)) await artwork.removeFavoritedBy(userId);
        else await artwork.addFavoritedBy(userId);

        res.redirect(`/artwork/${artwork.slug}`);
    } catch (err) {
        next(err);
    }
};
