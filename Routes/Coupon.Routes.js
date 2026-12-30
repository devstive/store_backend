const express = require("express");
const router = express.Router();

const {
  getAll,
  getOne,
  create,
  update,
  remove,
  validateCoupon,
} = require("../Controller/Coupon.Controller");

const authenticate = require("../Middleware/Authenticate");
const authorize = require("../Middleware/Authorize");

// All coupon routes require login
router.use(authenticate);

// Customer and Admin can view coupons
router.get("/", getAll);
router.get("/:id", getOne);

// Customer can validate coupon
router.post("/validate", validateCoupon);

// Only Admin can manage coupons
router.post("/", authorize("admin"), create);
router.put("/:id", authorize("admin"), update);
router.delete("/:id", authorize("admin"), remove);

module.exports = router;
