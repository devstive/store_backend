const express = require("express");
const router = express.Router();
const {getStoreContent,} = require("../Controller/StoreContent.Controller");

// Public API
router.get("/", getStoreContent);

module.exports = router;
