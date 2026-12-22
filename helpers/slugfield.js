const slugify = require("slugify");

function slugField(text) {
    return slugify(text, {
        lower: true,    
        strict: true,   
        locale: "tr",   
        trim: true      
    });
}

module.exports = slugField;