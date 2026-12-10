const { Order } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Order, "Order");