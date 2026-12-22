const bcrypt = require("bcrypt");
const { User, Role } = require("../models");
const slugField = require("../helpers/slugfield");
const online = require("../helpers/online");

exports.registerPage = (req, res) => {
    res.render("auth/register", { title: "Kayıt ol" });
};

exports.loginPage = (req, res) => {
    const success = req.query.registered ? "Kaydın tamamlandı, şimdi giriş yapabilirsin." : null;
    res.render("auth/login", { title: "Giriş yap", success });
};

exports.register = async (req, res, next) => {
    try {
        
        const name = (req.body.name || "").trim();
        const surname = (req.body.surname || "").trim();
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";
        const passwordConfirm = req.body.passwordConfirm || "";

        
        const errors = [];
        if (!name || !surname) errors.push("Ad ve soyad boş bırakılamaz.");
        if (!/^\S+@\S+\.\S+$/.test(email)) errors.push("Geçerli bir e-posta adresi yaz.");
        if (password.length < 8) errors.push("Şifre en az 8 karakter olmalı.");
        if (password !== passwordConfirm) errors.push("Şifreler birbirini tutmuyor.");

        if (errors.length === 0) {
            const existing = await User.findOne({ where: { email } });
            if (existing) errors.push("Bu e-posta adresiyle zaten bir hesap var.");
        }

        if (errors.length > 0) {
            return res.status(422).render("auth/register", {
                title: "Kayıt ol",
                errors,
                old: { name, surname, email }
            });
        }

       
        const hash = await bcrypt.hash(password, 10);

        
        const base = slugField(`${name} ${surname}`) || "sanatci";
        let slug = base;
        let n = 2;
        while (await User.findOne({ where: { slug } })) {
            slug = `${base}-${n}`;
            n++;
        }

        
        const role = await Role.findOne({ where: { name: "user" } });
        await User.create({ name, surname, email, password: hash, slug, roleId: role.id });

        
        res.redirect("/auth/login?registered=1");
    } catch (err) {
        next(err);
    }
};

exports.login = async (req, res, next) => {
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        
        const user = await User.findOne({ where: { email }, include: Role });

        
        const ok = user && await bcrypt.compare(password, user.password);
        if (!ok) {
            return res.status(401).render("auth/login", {
                title: "Giriş yap",
                errors: ["E-posta ya da şifre hatalı."],
                old: { email }
            });
        }

        
        req.session.regenerate(err => {
            if (err) return next(err);
            req.session.userId = user.id;
            req.session.role = user.role.name;

            
            req.session.save(err2 => {
                if (err2) return next(err2);
                res.redirect("/");
            });
        });
    } catch (err) {
        next(err);
    }
};

exports.logout = (req, res, next) => {
    online.leave(req.session.userId);
    req.session.destroy(err => {
        if (err) return next(err);
        res.clearCookie("connect.sid");
        res.redirect("/");
    });
};