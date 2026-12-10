const { Inventory } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Inventory, "Inventory");