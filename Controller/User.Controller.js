const { User } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(User, "User");