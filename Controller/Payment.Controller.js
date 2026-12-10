const { Payment } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Payment, "Payment");