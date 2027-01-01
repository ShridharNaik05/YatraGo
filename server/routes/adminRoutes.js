
import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  getAllUsers,
  getUserById,
  updateUserRole,
} from "../controllers/userController.js";
import {
  getDashboardStats,
} from "../controllers/adminDashboardController.js";

const router = express.Router();

// Admin dashboard
router.get(
  "/dashboard",
  protect,
  authorizeRoles("admin"),
  getDashboardStats
);

// Get all users (Admin only)
router.get(
  "/users",
  protect,
  authorizeRoles("admin"),
  getAllUsers
);

// Get single user (Admin only)
router.get(
  "/users/:id",
  protect,
  authorizeRoles("admin"),
  getUserById
);

// Update user role (Admin only)
router.patch(
  "/users/:id/role",
  protect,
  authorizeRoles("admin"),
  updateUserRole
);

export default router;
