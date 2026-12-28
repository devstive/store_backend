const express = require("express");
const router = express.Router();
const Authenticate = require("../Middleware/Authenticate");

const {getAll,getOne,create,update,remove} = require("../Controller/Order.Controller");

router.get("/", getAll);
router.get("/:id", getOne);
router.post("/", Authenticate, create);
router.put("/:id", update);
router.delete("/:id", remove);

module.exports = router;
