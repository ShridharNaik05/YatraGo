import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  createReview,
  getAllReviews,
  getReviewsByPackage,
  updateReview,
  deleteReview,
} from "../controllers/reviewController.js";

const router = express.Router();

// Create review (Customer)
router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  createReview
);

// Get all reviews (Admin and Staff)
router.get(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  getAllReviews
);

// Get reviews by package (Public)
router.get(
  "/package/:packageId",
  getReviewsByPackage
);

// Update own review (Customer)
router.patch(
  "/:id",
  protect,
  authorizeRoles("customer"),
  updateReview
);

// Delete own review (Customer)
router.delete(
  "/:id",
  protect,
  authorizeRoles("customer"),
  deleteReview
);

export default router;
