import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import upload from "../middleware/uploadMiddleware.js";

import {
  createPackage,
  getAllPackages,
  getPackageById,
  updatePackage,
  deletePackage,
  deletePackageImage,
} from "../controllers/packageController.js";

const router = express.Router();

// Create package with up to 5 images (Admin / Staff)
router.post(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  upload.array("images", 5),
  createPackage
);

// Get all packages (Public)
router.get("/", getAllPackages);

// Get single package by ID (Public)
router.get("/:id", getPackageById);

// Delete one package image (Admin / Staff)
router.delete(
  "/:id/images/:imageId",
  protect,
  authorizeRoles("admin", "staff"),
  deletePackageImage
);

// Update package and optionally upload additional images
router.patch(
  "/:id",
  protect,
  authorizeRoles("admin", "staff"),
  upload.array("images", 5),
  updatePackage
);

// Delete complete package (Admin only)
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deletePackage
);

export default router;
