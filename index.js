require("dotenv").config();
const csrf = require("./middlewares/csrf");
const adminRouter = require("./routes/admin");

const locals = require("./middlewares/locals");
const stats = require("./middlewares/stats");
const path = require("path");
const express = require("express");
const db = require("./data/db");
require("./models");
const seed = require("./data/seed");

const publicRouter = require("./routes/public");
const authRouter = require("./routes/auth");
const accountRouter = require("./routes/account");
const session = require("express-session");
const SequelizeStore = require("connect-session-sequelize")(session.Store); 

const app = express();
const PORT = process.env.PORT || 3000;


app.set("view engine", "ejs");                 
app.set("views", path.join(__dirname, "views"));  


app.locals.money = (value) => {
    const n = Number(value);
    return "₺" + n.toLocaleString("tr-TR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 });
};
app.locals.date = (value) => value.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

app.use(express.static(path.join(__dirname, "public")));  
app.use(express.urlencoded({ extended: false }));         

const sessionStore = new SequelizeStore({
    db: db,
    tableName: "sessions",
    checkExpirationInterval: 15 * 60 * 1000,
    expiration: 24 * 60 * 60 * 1000
});

app.use(session({
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000
    }
}));

app.use(locals);
app.use(stats);
app.use(csrf); 


app.use("/", publicRouter);
app.use("/auth", authRouter);
app.use("/account", accountRouter);

app.use("/admin", adminRouter);

app.use((req, res) => {
    res.status(404).render("errors/404", { title: "Sayfa bulunamadı" });
});


app.use((err, req, res, next) => {
    if (err.code === "EBADCSRFTOKEN") {
    return res.status(403).render("errors/403", {
        title: "Geçersiz istek",
        message: "Formun süresi dolmuş olabilir. Sayfayı yenileyip tekrar dene."
    });
}
    console.error(err);
    res.status(500).render("errors/500", { title: "Bir hata oluştu" });
});


async function start() {
    try {
        await db.authenticate();
        console.log("Veritabanına bağlandı");

        await db.sync();
        await sessionStore.sync();
        console.log("Tablolar hazır");

        await seed();
        console.log("Başlangıç verileri hazır");

        app.listen(PORT, () => {
            console.log(`Sunucu çalışıyor: http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error("Başlatılamadı:", err.message);
        process.exit(1);
    }
}

start();