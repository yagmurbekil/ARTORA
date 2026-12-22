const Role = require("./role");
const User = require("./user");
const Category = require("./category");
const Artwork = require("./artwork");
const Announcement = require("./announcement");
const GalleryImage = require("./galleryImage");
const Order = require("./order");
const OrderItem = require("./orderItem");
const Visit = require("./visit");
const Note = require("./note");



Role.hasMany(User, { foreignKey: { name: "roleId", allowNull: false }, onDelete: "RESTRICT" });
User.belongsTo(Role, { foreignKey: { name: "roleId", allowNull: false } });


User.hasMany(Artwork, { foreignKey: { name: "userId", allowNull: false }, onDelete: "CASCADE" });
Artwork.belongsTo(User, { foreignKey: { name: "userId", allowNull: false } });


Category.hasMany(Artwork, { foreignKey: { name: "categoryId", allowNull: false }, onDelete: "RESTRICT" });
Artwork.belongsTo(Category, { foreignKey: { name: "categoryId", allowNull: false } });


User.belongsToMany(Artwork, { through: "favorites", foreignKey: "userId", otherKey: "artworkId", as: "favoriteArtworks" });
Artwork.belongsToMany(User, { through: "favorites", foreignKey: "artworkId", otherKey: "userId", as: "favoritedBy" });


User.hasMany(Announcement, { foreignKey: { name: "userId", allowNull: true }, onDelete: "SET NULL" });
Announcement.belongsTo(User, { foreignKey: { name: "userId", allowNull: true } });


Category.hasMany(GalleryImage, { foreignKey: { name: "categoryId", allowNull: false }, onDelete: "RESTRICT" });
GalleryImage.belongsTo(Category, { foreignKey: { name: "categoryId", allowNull: false } });


User.hasMany(Order, { foreignKey: { name: "userId", allowNull: false }, onDelete: "RESTRICT" });
Order.belongsTo(User, { foreignKey: { name: "userId", allowNull: false } });


Order.hasMany(OrderItem, { foreignKey: { name: "orderId", allowNull: false }, onDelete: "CASCADE" });
OrderItem.belongsTo(Order, { foreignKey: { name: "orderId", allowNull: false } });


Artwork.hasMany(OrderItem, { foreignKey: { name: "artworkId", allowNull: true }, onDelete: "SET NULL" });
OrderItem.belongsTo(Artwork, { foreignKey: { name: "artworkId", allowNull: true } });


User.hasMany(Note, { foreignKey: { name: "userId", allowNull: true }, onDelete: "CASCADE" });
Note.belongsTo(User, { foreignKey: { name: "userId", allowNull: true } });



module.exports = { Role, User, Category, Artwork, Announcement, GalleryImage, Order, OrderItem, Visit, Note };