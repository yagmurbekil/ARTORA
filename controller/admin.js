const { User, Role, Artwork, Announcement, GalleryImage, Order } = require("../models");

exports.dashboard = async (req, res, next) => {
    try {
        const [users, artworks, announcements, galleryImages, orders] = await Promise.all([
            User.count(),
            Artwork.count(),
            Announcement.count(),
            GalleryImage.count(),
            Order.count()
        ]);

        const latestUsers = await User.findAll({
            attributes: ["id", "name", "surname", "email", "createdAt"],
            include: { model: Role, attributes: ["name"] },
            order: [["createdAt", "DESC"]],
            limit: 5
        });

        res.render("admin/index", {
            title: "Genel bakış",
            counts: { users, artworks, announcements, galleryImages, orders },
            latestUsers
        });
    } catch (err) {
        next(err);
    }
};