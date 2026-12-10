const { Collection } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Collection, "Collection");