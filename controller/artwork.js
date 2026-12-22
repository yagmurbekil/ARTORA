const { Artwork, Category, User } = require("../models");
const uniqueSlug = require("../helpers/uniqueSlug");
const removeImage = require("../helpers/removeImage");

const withDetails = [
    { model: User, attributes: ["id", "name", "surname", "slug"] },
    { model: Category, attributes: ["name", "slug"] }
];

function getCategories() {
    return Category.findAll({ order: [["name", "ASC"]] });
}


exports.explore = async (req, res, next) => {
    try {
        const categories = await getCategories();
        const selected = categories.find(c => c.slug === req.params.slug) || null;
        if (req.params.slug && !selected) return next();

        const where = { isPublished: true };
        if (selected) where.categoryId = selected.id;

        const artworks = await Artwork.findAll({
            where,
            include: withDetails,
            order: [["createdAt", "DESC"]]
        });
        res.render("public/explore", {
            title: selected ? selected.name : "Keşfet",
            categories,
            selected,
            artworks
        });
    } catch (err) {
        next(err);
    }
};

exports.detail = async (req, res, next) => {
    try {
        const artwork = await Artwork.findOne({
            where: { slug: req.params.slug, isPublished: true },
            include: withDetails
        });
        if (!artwork) return next();

        const userId = req.session.userId;
        res.render("public/artwork", {
            title: artwork.title,
            artwork,
            favoriteCount: await artwork.countFavoritedBy(),
            isFavorite: userId ? await artwork.hasFavoritedBy(userId) : false,
            isOwner: artwork.userId === userId,
            inCart: (req.session.cart || []).includes(artwork.id)
        });
    } catch (err) {
        next(err);
    }
};


function readForm(req, categories, oldImage) {
    const values = {
        title: (req.body.title || "").trim(),
        description: (req.body.description || "").trim(),
        categoryId: Number(req.body.categoryId) || 0,
        price: Number(req.body.price || 0),
        isPublished: req.body.isPublished === "on"
    };

    const errors = [];
    if (!values.title) errors.push("Eserin adını yaz.");
    if (values.title.length > 150) errors.push("Eser adı en fazla 150 karakter olabilir.");
    if (!categories.some(c => c.id === values.categoryId)) errors.push("Bir kategori seç.");
    if (!(values.price >= 0 && values.price <= 1000000)) errors.push("Fiyat 0 ile 1.000.000 arasında olmalı.");
    if (req.fileError) errors.push(req.fileError);
    else if (!req.file && !oldImage) errors.push("Eserin resmini seç.");

    return { values, errors };
}

exports.mine = async (req, res, next) => {
    try {
        const artworks = await Artwork.findAll({
            where: { userId: req.session.userId },
            include: withDetails,
            order: [["createdAt", "DESC"]]
        });
        res.render("account/artworks", {
            title: "Eserlerim",
            artworks,
            message: req.query.saved ? "Eser kaydedildi." : req.query.deleted ? "Eser silindi." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.addPage = async (req, res, next) => {
    try {
        res.render("account/artwork-form", {
            title: "Eser ekle",
            action: "/account/artworks/add",
            categories: await getCategories(),
            old: { isPublished: true }
        });
    } catch (err) {
        next(err);
    }
};

exports.add = async (req, res, next) => {
    try {
        const categories = await getCategories();
        const { values, errors } = readForm(req, categories);

        if (errors.length > 0) {
            if (req.file) await removeImage(req.file.filename);
            return res.status(422).render("account/artwork-form", {
                title: "Eser ekle",
                action: "/account/artworks/add",
                categories,
                errors,
                old: values
            });
        }

        await Artwork.create({
            ...values,
            slug: await uniqueSlug(Artwork, values.title),
            image: req.file.filename,
            userId: req.session.userId
        });
        res.redirect("/account?saved=1");
    } catch (err) {
        next(err);
    }
};

exports.editPage = async (req, res, next) => {
    try {
        res.render("account/artwork-form", {
            title: "Eseri düzenle",
            action: `/account/artworks/edit/${req.artwork.id}`,
            categories: await getCategories(),
            old: req.artwork
        });
    } catch (err) {
        next(err);
    }
};

exports.edit = async (req, res, next) => {
    try {
        const artwork = req.artwork;
        const oldImage = artwork.image;
        const categories = await getCategories();
        const { values, errors } = readForm(req, categories, oldImage);

        if (errors.length > 0) {
            if (req.file) await removeImage(req.file.filename);
            return res.status(422).render("account/artwork-form", {
                title: "Eseri düzenle",
                action: `/account/artworks/edit/${artwork.id}`,
                categories,
                errors,
                old: { ...values, image: oldImage }
            });
        }

        await artwork.update({
            ...values,
            slug: await uniqueSlug(Artwork, values.title, artwork.id),
            image: req.file ? req.file.filename : oldImage
        });
        if (req.file) await removeImage(oldImage);

        res.redirect("/account?saved=1");
    } catch (err) {
        next(err);
    }
};

exports.remove = async (req, res, next) => {
    try {
        await req.artwork.destroy();
        await removeImage(req.artwork.image);
        res.redirect("/account?deleted=1");
    } catch (err) {
        next(err);
    }
};


exports.adminList = async (req, res, next) => {
    try {
        const artworks = await Artwork.findAll({
            include: withDetails,
            order: [["createdAt", "DESC"]]
        });
        res.render("admin/artworks/index", {
            title: "Eserler",
            artworks,
            message: req.query.saved ? "Yayın durumu değişti." : req.query.deleted ? "Eser silindi." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.adminToggle = async (req, res, next) => {
    try {
        const artwork = await Artwork.findByPk(req.params.id);
        if (!artwork) return next();

        await artwork.update({ isPublished: !artwork.isPublished });
        res.redirect("/admin/artworks?saved=1");
    } catch (err) {
        next(err);
    }
};

exports.adminRemove = async (req, res, next) => {
    try {
        const artwork = await Artwork.findByPk(req.params.id);
        if (!artwork) return next();

        await artwork.destroy();
        await removeImage(artwork.image);
        res.redirect("/admin/artworks?deleted=1");
    } catch (err) {
        next(err);
    }
};
