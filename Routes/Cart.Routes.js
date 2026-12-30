const express = require("express");
const router = express.Router();

const {
  getMyCart,
  clearCart,
} = require("../Controller/Cart.Controller");

const authenticate = require("../Middleware/Authenticate");

// All cart routes require login
router.use(authenticate);

// Get logged-in customer's cart
router.get("/", getMyCart);

// Clear logged-in customer's cart
router.delete("/clear", clearCart);

module.exports = router;
