const { Address } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Address, "Address");