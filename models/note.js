const { DataTypes } = require("sequelize");
const db = require("../data/db");

const Note = db.define("note", {
    text: {
        type: DataTypes.STRING(90),
        allowNull: false
    },
    author: {
        type: DataTypes.STRING(201),
        allowNull: false
    },
    color: {
        type: DataTypes.ENUM("yellow", "white", "pink"),
        allowNull: false,
        defaultValue: "yellow"
    }
});

module.exports = Note;
