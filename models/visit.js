const { DataTypes } = require("sequelize");
const db = require("../data/db");

const Visit = db.define("visit", {
    ip: {
        type: DataTypes.STRING(45),           
        allowNull: false
    }
}, {
    updatedAt: false,                         
    indexes: [
        { fields: ["ip", "createdAt"] }       
    ]
});

module.exports = Visit;