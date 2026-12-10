const { Shipping } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Shipping, "Shipping");