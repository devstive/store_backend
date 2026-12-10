const { Cart } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Cart, "Cart");