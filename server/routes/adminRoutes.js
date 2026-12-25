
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

const router = express.Router();

// Admin dashboard
router.get(
  "/dashboard",
  protect,
  authorizeRoles("admin"),
  (req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome to the Admin Dashboard",
      admin: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  }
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
