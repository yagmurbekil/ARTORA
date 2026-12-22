const { DataTypes } = require("sequelize");
const db = require("../data/db");

const Order = db.define("order", {
    totalPrice: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM("pending", "completed", "cancelled"),
        allowNull: false,
        defaultValue: "pending"               
    }
});

module.exports = Order;