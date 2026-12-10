const { ProductVariant } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(ProductVariant, "Variant");