import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  createBooking,
  getAllBookings,
  getBookingById,
  getMyBookings,
  updateBookingStatus,
  cancelBooking,
} from "../controllers/bookingController.js";

const router = express.Router();

// Create booking (Customer only)
router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  createBooking
);

// Get all bookings (Admin / Staff only)
router.get(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  getAllBookings
);

// Get logged-in customer's bookings
router.get(
  "/my",
  protect,
  authorizeRoles("customer"),
  getMyBookings
);

// Get booking by ID (Admin and Staff)
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "staff"),
  getBookingById
);

// Update booking status (Admin and Staff)
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin", "staff"),
  updateBookingStatus
);

// Cancel booking (Customer only)
router.patch(
  "/:id/cancel",
  protect,
  authorizeRoles("customer"),
  cancelBooking
);

export default router;
