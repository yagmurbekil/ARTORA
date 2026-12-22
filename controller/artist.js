const { User, Artwork, Category } = require("../models");
const removeImage = require("../helpers/removeImage");

exports.list = async (req, res, next) => {
    try {
        const artists = await User.findAll({
            attributes: ["id", "name", "surname", "slug", "bio", "avatar"],
            include: { model: Artwork, attributes: ["image"], where: { isPublished: true } },
            order: [["name", "ASC"]]
        });
        res.render("public/artists", { title: "Sanatçılar", artists });
    } catch (err) {
        next(err);
    }
};

exports.detail = async (req, res, next) => {
    try {
        const artist = await User.findOne({
            attributes: ["id", "name", "surname", "slug", "bio", "avatar"],
            where: { slug: req.params.slug }
        });
        if (!artist) return next();

        const artworks = await Artwork.findAll({
            where: { userId: artist.id, isPublished: true },
            include: [
                { model: Category, attributes: ["name", "slug"] },
                { model: User, as: "favoritedBy", attributes: ["id"] }
            ],
            order: [["createdAt", "DESC"]]
        });

        res.render("public/artist", {
            title: `${artist.name} ${artist.surname}`,
            artist,
            artworks,
            favoriteCount: artworks.reduce((sum, a) => sum + a.favoritedBy.length, 0),
            isOwner: artist.id === req.session.userId
        });
    } catch (err) {
        next(err);
    }
};


exports.profilePage = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.session.userId);
        res.render("account/profile", {
            title: "Profilim",
            old: { name: user.name, surname: user.surname, bio: user.bio, avatar: user.avatar },
            message: req.query.saved ? "Profilin kaydedildi." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.saveProfile = async (req, res, next) => {
    try {
        const user = await User.findByPk(req.session.userId);
        const values = {
            name: (req.body.name || "").trim(),
            surname: (req.body.surname || "").trim(),
            bio: (req.body.bio || "").trim()
        };

        const errors = [];
        if (!values.name || !values.surname) errors.push("Ad ve soyad boş bırakılamaz.");
        if (values.name.length > 100 || values.surname.length > 100) errors.push("Ad ve soyad en fazla 100 karakter olabilir.");
        if (values.bio.length > 1000) errors.push("Tanıtım yazısı en fazla 1000 karakter olabilir.");
        if (req.fileError) errors.push(req.fileError);

        if (errors.length > 0) {
            if (req.file) await removeImage(req.file.filename);
            return res.status(422).render("account/profile", {
                title: "Profilim",
                errors,
                old: { ...values, avatar: user.avatar }
            });
        }

        const oldAvatar = user.avatar;
        await user.update({ ...values, avatar: req.file ? req.file.filename : oldAvatar });
        if (req.file && oldAvatar) await removeImage(oldAvatar);

        res.redirect("/account/profile?saved=1");
    } catch (err) {
        next(err);
    }
};
