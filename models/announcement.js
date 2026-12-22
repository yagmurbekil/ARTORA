const { DataTypes } = require("sequelize");
const db = require("../data/db");

const Announcement = db.define("announcement", {
    title: {
        type: DataTypes.STRING(200),
        allowNull: false
    },
    slug: {                                   
        type: DataTypes.STRING(220),
        allowNull: false,
        unique: true
    },
    content: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    image: {                                  
        type: DataTypes.STRING(255)
    },
    isPublished: {                            
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    }
});

module.exports = Announcement;