const express = require("express");
const router = express.Router();

const {
  getDashboard,
  getAllUsers,
  getSingleUser,
  updateUserStatus,
} = require("../Controller/Admin.Controller");

const authenticate = require("../Middleware/Authenticate");
const authorize = require("../Middleware/Authorize");
const {
  updateStoreContent,
} = require("../Controller/StoreContent.Controller");

const uploadBanner = require("../Middleware/StoreBannerUpload");

// Admin authentication and authorization
router.use(authenticate);
router.use(authorize("admin"));

// Dashboard
router.get("/dashboard", getDashboard);

// Users
router.get("/users", getAllUsers);
router.get("/users/:id", getSingleUser);
router.patch("/users/:id/status", updateUserStatus);

// Store Content Management
router.put(
  "/store-content",
  uploadBanner.single("bannerImage"),
  updateStoreContent
);

module.exports = router;

