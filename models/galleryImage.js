const { DataTypes } = require("sequelize");
const db = require("../data/db");

const GalleryImage = db.define("galleryImage", {
    title: {
        type: DataTypes.STRING(150),
        allowNull: false
    },
    description: {
        type: DataTypes.TEXT
    },
    image: {                                  
        type: DataTypes.STRING(255),
        allowNull: false
    }
}, {
    tableName: "gallery_images"               
});

module.exports = GalleryImage;