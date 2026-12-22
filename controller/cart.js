const { Op } = require("sequelize");
const { Artwork, User, Order, OrderItem } = require("../models");
const db = require("../data/db");

async function getCartArtworks(req) {
    const artworks = await Artwork.findAll({
        where: {
            id: req.session.cart || [],
            isPublished: true,
            price: { [Op.gt]: 0 },
            userId: { [Op.ne]: req.session.userId }
        },
        include: { model: User, attributes: ["name", "surname", "slug"] }
    });
    req.session.cart = artworks.map(a => a.id);
    return artworks;
}

function sumPrices(artworks) {
    return artworks.reduce((sum, a) => sum + Number(a.price), 0);
}

exports.page = async (req, res, next) => {
    try {
        const artworks = await getCartArtworks(req);
        res.locals.cartCount = artworks.length;
        res.render("account/cart", { title: "Sepetim", artworks, total: sumPrices(artworks) });
    } catch (err) {
        next(err);
    }
};

exports.add = async (req, res, next) => {
    try {
        const artwork = await Artwork.findOne({ where: { id: req.params.id, isPublished: true } });
        if (!artwork || Number(artwork.price) <= 0 || artwork.userId === req.session.userId) return next();

        const cart = req.session.cart || [];
        if (!cart.includes(artwork.id)) cart.push(artwork.id);
        req.session.cart = cart;

        res.redirect("/account/cart");
    } catch (err) {
        next(err);
    }
};

exports.remove = (req, res) => {
    const id = Number(req.params.id);
    req.session.cart = (req.session.cart || []).filter(x => x !== id);
    res.redirect("/account/cart");
};

exports.checkout = async (req, res, next) => {
    try {
        const artworks = await getCartArtworks(req);
        if (artworks.length === 0) return res.redirect("/account/cart");

        await db.transaction(async (t) => {
            const order = await Order.create({
                userId: req.session.userId,
                totalPrice: sumPrices(artworks).toFixed(2)
            }, { transaction: t });

            await OrderItem.bulkCreate(artworks.map(a => ({
                orderId: order.id,
                artworkId: a.id,
                title: a.title,
                price: a.price
            })), { transaction: t });
        });

        req.session.cart = [];
        res.redirect("/account/orders?created=1");
    } catch (err) {
        next(err);
    }
};
