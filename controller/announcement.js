const { Announcement, User } = require("../models");
const uniqueSlug = require("../helpers/uniqueSlug");
const removeImage = require("../helpers/removeImage");

function readForm(req) {
    const title = (req.body.title || "").trim();
    const content = (req.body.content || "").trim();
    const isPublished = req.body.isPublished === "on";

    const errors = [];
    if (!title) errors.push("Başlık boş bırakılamaz.");
    if (title.length > 200) errors.push("Başlık en fazla 200 karakter olabilir.");
    if (!content) errors.push("İçerik boş bırakılamaz.");
    if (req.fileError) errors.push(req.fileError);

    return { values: { title, content, isPublished }, errors };
}

exports.list = async (req, res, next) => {
    try {
        const announcements = await Announcement.findAll({
            include: { model: User, attributes: ["name", "surname"] },
            order: [["createdAt", "DESC"]]
        });

        res.render("admin/announcements/index", {
            title: "Haberler",
            announcements,
            message: req.query.saved ? "Haber kaydedildi." : req.query.deleted ? "Haber silindi." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.addPage = (req, res) => {
    res.render("admin/announcements/form", {
        title: "Haber ekle",
        action: "/admin/announcements/add"
    });
};

exports.add = async (req, res, next) => {
    try {
        const { values, errors } = readForm(req);

        if (errors.length > 0) {
            if (req.file) await removeImage(req.file.filename);
            return res.status(422).render("admin/announcements/form", {
                title: "Haber ekle",
                action: "/admin/announcements/add",
                errors,
                old: values
            });
        }

        await Announcement.create({
            ...values,
            slug: await uniqueSlug(Announcement, values.title),
            image: req.file ? req.file.filename : null,
            userId: req.session.userId
        });

        res.redirect("/admin/announcements?saved=1");
    } catch (err) {
        next(err);
    }
};
exports.editPage = async (req, res, next) => {
    try {
        const item = await Announcement.findByPk(req.params.id);
        if (!item) return next();

        res.render("admin/announcements/form", {
            title: "Haberi düzenle",
            action: `/admin/announcements/edit/${item.id}`,
            old: item
        });
    } catch (err) {
        next(err);
    }
};

exports.edit = async (req, res, next) => {
    try {
        const { values, errors } = readForm(req);
        const item = await Announcement.findByPk(req.params.id);

        if (!item || errors.length > 0) {
            if (req.file) await removeImage(req.file.filename);
            if (!item) return next();
            return res.status(422).render("admin/announcements/form", {
                title: "Haberi düzenle",
                action: `/admin/announcements/edit/${item.id}`,
                errors,
                old: { ...values, image: item.image }
            });
        }

        const oldImage = item.image;
        await item.update({
            ...values,
            slug: await uniqueSlug(Announcement, values.title, item.id),
            image: req.file ? req.file.filename : oldImage
        });
        if (req.file && oldImage) await removeImage(oldImage);

        res.redirect("/admin/announcements?saved=1");
    } catch (err) {
        next(err);
    }
};

exports.remove = async (req, res, next) => {
    try {
        const item = await Announcement.findByPk(req.params.id);
        if (!item) return next();

        await item.destroy();
        if (item.image) await removeImage(item.image);

        res.redirect("/admin/announcements?deleted=1");
    } catch (err) {
        next(err);
    }
};