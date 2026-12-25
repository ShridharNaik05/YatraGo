import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  createPackage,
  getAllPackages,
  getPackageById,
  updatePackage,
  deletePackage,
} from "../controllers/packageController.js";

const router = express.Router();

// Create package (Admin / Staff only)
router.post(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  createPackage
);

// Get all packages (Public)
router.get("/", getAllPackages);

// Get single package by ID (Public)
router.get("/:id", getPackageById);

// Update package (Admin / Staff only)
router.patch(
  "/:id",
  protect,
  authorizeRoles("admin", "staff"),
  updatePackage
);

// Delete package (Admin only)
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deletePackage
);

export default router;
