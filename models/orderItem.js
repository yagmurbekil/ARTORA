const { DataTypes } = require("sequelize");
const db = require("../data/db");

const OrderItem = db.define("orderItem", {

    title: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),
        allowNull: false
    }
}, {
    tableName: "order_items",
    timestamps: false                        
});

module.exports = OrderItem;