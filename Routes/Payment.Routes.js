const express = require("express");
const router = express.Router();

const {
  getAll,
  getOne,
  create,
  update,
  remove
} = require("../Controller/Payment.Controller");

const Authenticate = require("../Middleware/Authenticate");
const Authorize = require("../Middleware/Authorize");

// Only authenticated admins can manage payments
router.use(Authenticate);
router.use(Authorize("admin"));

router.get("/", getAll);
router.get("/:id", getOne);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", remove);

module.exports = router;

