const { Role, Category } = require("../models");
const slugField = require("../helpers/slugfield");

const roles = ["admin", "user"];

const categories = [
    "Dijital Sanat",
    "İllüstrasyon",
    "Yağlı Boya",
    "Suluboya",
    "Karakalem",
    "Fotoğraf",
    "Heykel ve 3B"
];

async function seed() {
    for (const name of roles) {
        await Role.findOrCreate({ where: { name } });
    }

    for (const name of categories) {
        await Category.findOrCreate({
            where: { slug: slugField(name) },   
            defaults: { name }                  
        });
    }
}

module.exports = seed;