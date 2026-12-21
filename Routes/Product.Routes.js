const express = require("express");
const router = express.Router();

const {
  getAll,
  getOne,
  create,
  update,
  remove,
} = require("../Controller/Product.Controller");

const {
  uploadProductImages,
  uploadProductVideo,
} = require("../Controller/ProductMedia.Controller");

const upload = require("../Middleware/Upload");
const authenticate = require("../Middleware/Authenticate");
const authorize = require("../Middleware/Authorize");

// Existing Product CRUD APIs
router.get("/", getAll);
router.get("/:id", getOne);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", remove);

// Product Media APIs
router.post(
  "/:id/images",
  authenticate,
  authorize("admin", "supplier"),
  upload.array("images", 5),
  uploadProductImages
);

router.post(
  "/:id/videos",
  authenticate,
  authorize("admin", "supplier"),
  upload.single("video"),
  uploadProductVideo
);

module.exports = router;

