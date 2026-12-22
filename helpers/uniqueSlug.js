const { Op } = require("sequelize");
const slugField = require("./slugfield");

module.exports = async (Model, text, ignoreId = 0) => {
    const base = slugField(text) || "kayit";
    let slug = base;
    let n = 2;
    while (await Model.findOne({ where: { slug, id: { [Op.ne]: ignoreId } } })) {
        slug = `${base}-${n}`;
        n++;
    }
    return slug;
};