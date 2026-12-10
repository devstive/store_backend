const { Return } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Return, "Return");