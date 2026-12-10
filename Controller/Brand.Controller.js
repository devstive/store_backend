const { Brand } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Brand, "Brand");