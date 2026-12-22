const { DataTypes } = require("sequelize");
const db = require("../data/db");


const Role = db.define("role", {
    name: {
        type: DataTypes.STRING(30),
        allowNull: false,
        unique: true
    }
}, {
    timestamps: false
});

module.exports = Role;