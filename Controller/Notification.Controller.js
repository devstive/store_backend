const { Notification } = require("../Model");
const createCrudController = require("./Base.Controller");

module.exports = createCrudController(Notification, "Notification");