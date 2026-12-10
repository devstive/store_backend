const { Review } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Review, "Review");