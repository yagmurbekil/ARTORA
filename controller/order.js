const { Order, OrderItem, User } = require("../models");

const statuses = { pending: "Bekliyor", completed: "Tamamlandı", cancelled: "İptal edildi" };

exports.mine = async (req, res, next) => {
    try {
        const orders = await Order.findAll({
            where: { userId: req.session.userId },
            include: OrderItem,
            order: [["createdAt", "DESC"]]
        });
        res.render("account/orders", {
            title: "Siparişlerim",
            orders,
            statuses,
            message: req.query.created ? "Demo siparişin oluşturuldu. Ödeme alınmadı." : null
        });
    } catch (err) {
        next(err);
    }
};


exports.adminList = async (req, res, next) => {
    try {
        const orders = await Order.findAll({
            include: [OrderItem, { model: User, attributes: ["name", "surname", "email"] }],
            order: [["createdAt", "DESC"]]
        });
        res.render("admin/orders/index", {
            title: "Siparişler",
            orders,
            statuses,
            message: req.query.saved ? "Sipariş durumu değişti." : null
        });
    } catch (err) {
        next(err);
    }
};

exports.changeStatus = async (req, res, next) => {
    try {
        const order = await Order.findByPk(req.params.id);
        if (!order || !Object.keys(statuses).includes(req.body.status)) return next();

        await order.update({ status: req.body.status });
        res.redirect("/admin/orders?saved=1");
    } catch (err) {
        next(err);
    }
};
