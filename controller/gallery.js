const { GalleryImage, Category, Artwork, User } = require("../models");
const removeImage = require("../helpers/removeImage");

function getCategories() {
    return Category.findAll({ order: [["name", "ASC"]] });
}

async function readForm(req, oldImage) {
    const values = {
        title: (req.body.title || "").trim(),
        description: (req.body.description || "").trim(),
        categoryId: Number(req.body.categoryId) || 0
    };

    const errors = [];
    if (!values.title) errors.push("Başlık boş bırakılamaz.");
    if (values.title.length > 150) errors.push("Başlık en fazla 150 karakter olabilir.");
    if (!await Category.findByPk(values.categoryId)) errors.push("Bir kategori seç.");
    if (req.fileError) errors.push(req.fileError);
    else if (!req.file && !oldImage) errors.push("Bir resim seç.");

    return { values, errors };
}


exports.page = async (req, res, next) => {
    try {
        const categories = await getCategories();
        const selected = categories.find(c => c.slug === req.query.category) || null;

        const where = selected ? { categoryId: selected.id } : {};

        const [images, artworks] = await Promise.all([
            GalleryImage.findAll({
                where,
                include: { model: Category, attributes: ["name"] }
            }),
            Artwork.findAll({
                where: { ...where, isPublished: true },
                include: [
                    { model: Category, attributes: ["name"] },
                    { model: User, attributes: ["name", "surname"] }
                ]
            })
        ]);

        const items = [
            ...images.map(i => ({
                title: i.title, text: i.description || "", image: i.image,
                category: i.category.name, link: "", createdAt: i.createdAt
            })),
            ...artworks.map(a => ({
                title: a.title, text: `${a.user.name} ${a.user.surname}`, image: a.image,
                category: a.category.name, link: `/artwork/${a.slug}`, createdAt: a.createdAt
            }))
        ].sort((x, y) => y.createdAt - x.createdAt);

        res.render("public/gallery", { title: "Resim galerisi", categories, selected, items });
    } catch (err) {
        next(err);
    }
};


exports.list = async (req, res, next) => {
    try {
        const images = await GalleryImage.findAll({
            include: { model: Category, attributes: ["name"] },
            order: [["createdAt", "DESC"]]
        });
        res.render("admin/gallery/index", {
            title: "Resim galerisi",
            images,
            message: req.query.saved ? "Resim kaydedildi." : req.query.deleted ? "Resim silindi." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.addPage = async (req, res, next) => {
    try {
        res.render("admin/gallery/form", {
            title: "Resim ekle",
            action: "/admin/gallery/add",
            categories: await getCategories()
        });
    } catch (err) {
        next(err);
    }
};

exports.add = async (req, res, next) => {
    try {
        const { values, errors } = await readForm(req);

        if (errors.length > 0) {
            if (req.file) await removeImage(req.file.filename);
            return res.status(422).render("admin/gallery/form", {
                title: "Resim ekle",
                action: "/admin/gallery/add",
                categories: await getCategories(),
                errors,
                old: values
            });
        }

        await GalleryImage.create({ ...values, image: req.file.filename });
        res.redirect("/admin/gallery?saved=1");
    } catch (err) {
        next(err);
    }
};

exports.editPage = async (req, res, next) => {
    try {
        const item = await GalleryImage.findByPk(req.params.id);
        if (!item) return next();

        res.render("admin/gallery/form", {
            title: "Resmi düzenle",
            action: `/admin/gallery/edit/${item.id}`,
            categories: await getCategories(),
            old: item
        });
    } catch (err) {
        next(err);
    }
};

exports.edit = async (req, res, next) => {
    try {
        const item = await GalleryImage.findByPk(req.params.id);
        if (!item) {
            if (req.file) await removeImage(req.file.filename);
            return next();
        }

        const oldImage = item.image;
        const { values, errors } = await readForm(req, oldImage);

        if (errors.length > 0) {
            if (req.file) await removeImage(req.file.filename);
            return res.status(422).render("admin/gallery/form", {
                title: "Resmi düzenle",
                action: `/admin/gallery/edit/${item.id}`,
                categories: await getCategories(),
                errors,
                old: { ...values, image: oldImage }
            });
        }

        await item.update({ ...values, image: req.file ? req.file.filename : oldImage });
        if (req.file) await removeImage(oldImage);

        res.redirect("/admin/gallery?saved=1");
    } catch (err) {
        next(err);
    }
};

exports.remove = async (req, res, next) => {
    try {
        const item = await GalleryImage.findByPk(req.params.id);
        if (!item) return next();

        await item.destroy();
        await removeImage(item.image);
        res.redirect("/admin/gallery?deleted=1");
    } catch (err) {
        next(err);
    }
};
