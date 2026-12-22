const { DataTypes } = require("sequelize");
const db = require("../data/db");

const User = db.define("user", {
    name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    surname: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    slug: {                                   
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true
    },
    email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
        validate: { isEmail: true }           
    },
    password: {                               
        type: DataTypes.STRING(255),
        allowNull: false
    },
    bio: {
        type: DataTypes.TEXT
    },
    avatar: {                                 
        type: DataTypes.STRING(255)
    }
});


module.exports = User;