const express = require("express");
const router = express.Router();

const {checkout} = require("../Controller/Checkout.Controller");

router.post("/", checkout);

module.exports = router;
