const { Op } = require("sequelize");
const { Category, Artwork, GalleryImage } = require("../models");
const uniqueSlug = require("../helpers/uniqueSlug");

async function readForm(req, ignoreId = 0) {
    const name = (req.body.name || "").trim();
    let error = null;

    if (!name) error = "Kategori adını yaz.";
    else if (name.length > 100) error = "Kategori adı en fazla 100 karakter olabilir.";
    else if (await Category.findOne({ where: { name, id: { [Op.ne]: ignoreId } } })) {
        error = "Bu adda bir kategori zaten var.";
    }
    return { name, error };
}

async function showList(req, res, extra = {}) {
    const categories = await Category.findAll({ order: [["name", "ASC"]] });

    const rows = await Promise.all(categories.map(async (c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        artworks: await Artwork.count({ where: { categoryId: c.id } }),
        images: await GalleryImage.count({ where: { categoryId: c.id } })
    })));

    res.render("admin/categories/index", { title: "Kategoriler", rows, ...extra });
}

exports.list = async (req, res, next) => {
    try {
        await showList(req, res, {
            message: req.query.saved ? "Kategori kaydedildi." : req.query.deleted ? "Kategori silindi." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.add = async (req, res, next) => {
    try {
        const { name, error } = await readForm(req);
        if (error) return await showList(req, res.status(422), { error, oldName: name });

        await Category.create({ name, slug: await uniqueSlug(Category, name) });
        res.redirect("/admin/categories?saved=1");
    } catch (err) {
        next(err);
    }
};

exports.editPage = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id);
        if (!category) return next();
        res.render("admin/categories/form", { title: "Kategoriyi düzenle", id: category.id, name: category.name });
    } catch (err) {
        next(err);
    }
};

exports.edit = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id);
        if (!category) return next();

        const { name, error } = await readForm(req, category.id);
        if (error) {
            return res.status(422).render("admin/categories/form", {
                title: "Kategoriyi düzenle", id: category.id, name, error
            });
        }

        await category.update({ name, slug: await uniqueSlug(Category, name, category.id) });
        res.redirect("/admin/categories?saved=1");
    } catch (err) {
        next(err);
    }
};

exports.remove = async (req, res, next) => {
    try {
        const category = await Category.findByPk(req.params.id);
        if (!category) return next();

        const where = { categoryId: category.id };
        const used = await Artwork.count({ where }) + await GalleryImage.count({ where });
        if (used > 0) {
            return await showList(req, res.status(422), {
                error: `"${category.name}" silinemez: içinde ${used} kayıt var. Önce onları taşı ya da sil.`
            });
        }

        await category.destroy();
        res.redirect("/admin/categories?deleted=1");
    } catch (err) {
        next(err);
    }
};
