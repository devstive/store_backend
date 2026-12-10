const { Category } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Category, "Category");