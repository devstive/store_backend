const { Coupon } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Coupon, "Coupon");