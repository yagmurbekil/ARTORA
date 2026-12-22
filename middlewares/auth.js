exports.isAuth = (req, res, next) => {
    if (!req.session.userId) {
        return res.redirect("/auth/login");
    }
    next();
};

exports.isAdmin = (req, res, next) => {
    if (req.session.role !== "admin") {
        return res.status(403).render("errors/403", { title: "Yetkisiz erişim" });
    }
    next();
};

exports.isGuest = (req, res, next) => {
    if (req.session.userId) {
        return res.redirect("/");
    }
    next();
};