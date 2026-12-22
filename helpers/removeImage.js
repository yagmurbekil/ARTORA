const fs = require("fs/promises");
const path = require("path");

module.exports = (name) => {
    return fs.rm(path.join(__dirname, "..", "public", "uploads", name), { force: true });
};
