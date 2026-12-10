const express = require("express");
const router = express.Router();

const {getDashboard,getProfile,updateProfile,getMyProducts,getMyOrders,getMyInventory} = require("../Controller/Supplier.Controller");

const authenticate = require("../Middleware/Authenticate");
const authorize = require("../Middleware/Authorize");

// Authentication and supplier authorization
router.use(authenticate);
router.use(authorize("supplier"));

router.get("/dashboard", getDashboard);

router.get("/profile", getProfile);
router.patch("/profile", updateProfile);
router.get("/products", getMyProducts);
router.get("/orders", getMyOrders);
router.get("/inventory", getMyInventory);

module.exports = router;
