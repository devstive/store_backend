const { Wishlist } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Wishlist, "Wishlist");