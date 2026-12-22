const { DataTypes } = require("sequelize");
const db = require("../data/db");

const Category = db.define("category", {
    name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true
    },
    slug: {                                  
        type: DataTypes.STRING(120),
        allowNull: false,
        unique: true
    }
}, {
    timestamps: false
});

module.exports = Category;