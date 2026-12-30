const express = require("express");
const router = express.Router();

const { checkout } = require("../Controller/Checkout.Controller");
const authenticate = require("../Middleware/Authenticate");

// Only logged-in customers can checkout
router.post("/", authenticate, checkout);

module.exports = router;
