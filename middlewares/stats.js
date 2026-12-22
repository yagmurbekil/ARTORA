const { Op } = require("sequelize");
const { Visit } = require("../models");
const online = require("../helpers/online");

const HOURS = Number(process.env.VISIT_HOURS) || 2;

module.exports = async (req, res, next) => {
    try {
        if (req.session.userId) online.touch(req.session.userId);

        const isPage = req.method === "GET" && (req.headers.accept || "").includes("text/html");

        if (isPage) {
            const ip = req.ip.replace("::ffff:", "");
            const limit = new Date(Date.now() - HOURS * 60 * 60 * 1000);

            const visited = await Visit.findOne({
                where: { ip, createdAt: { [Op.gte]: limit } }
            });
            if (!visited) await Visit.create({ ip });
        }

        res.locals.stats = { visits: await Visit.count(), online: online.count() };
        next();
    } catch (err) {
        next(err);
    }
};
