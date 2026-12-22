const { DataTypes } = require("sequelize");
const db = require("../data/db");

const Artwork = db.define("artwork", {
    title: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    slug: {                                   
        type: DataTypes.STRING(180),
        allowNull: false,
        unique: true
    },
    description: {
        type: DataTypes.TEXT
    },
    image: {                                  
        type: DataTypes.STRING(255),
        allowNull: false                      
    },
    price: {
        type: DataTypes.DECIMAL(10, 2),       
        allowNull: false,
        defaultValue: 0,
        validate: { min: 0 }                  
    },
    isPublished: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
    }
});

module.exports = Artwork;