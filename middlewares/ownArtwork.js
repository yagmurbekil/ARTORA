const { Artwork } = require("../models");

module.exports = async (req, res, next) => {
    try {
        const artwork = await Artwork.findOne({
            where: { id: req.params.id, userId: req.session.userId }
        });
        if (!artwork) {
            return res.status(404).render("errors/404", { title: "Sayfa bulunamadı" });
        }
        req.artwork = artwork;
        next();
    } catch (err) {
        next(err);
    }
};
