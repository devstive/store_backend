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

// Product CRUD
router.get("/", getAll);
router.get("/:id", getOne);

router.post(
  "/",
  authenticate,
  authorize("admin", "supplier"),
  upload.fields([
    { name: "images", maxCount: 20 },
    { name: "video", maxCount: 10 },
  ]),
  create
);

router.put(
  "/:id",
  authenticate,
  authorize("admin", "supplier"),
  update
);

router.delete(
  "/:id",
  authenticate,
  authorize("admin", "supplier"),
  remove
);

// Upload multiple images separately
router.post(
  "/:id/images",
  authenticate,
  authorize("admin", "supplier"),
  upload.array("images", 20),
  uploadProductImages
);

// Upload multiple videos separately
router.post(
  "/:id/videos",
  authenticate,
  authorize("admin", "supplier"),
  upload.array("video", 10),
  uploadProductVideo
);

module.exports = router;
