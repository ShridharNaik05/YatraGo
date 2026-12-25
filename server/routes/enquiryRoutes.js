import express from "express";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";
import {
  createEnquiry,
  getAllEnquiries,
  getEnquiryById,
  updateEnquiryStatus,
  deleteEnquiry,
} from "../controllers/enquiryController.js";

const router = express.Router();

// Submit customized trip enquiry (Customer only)
router.post(
  "/",
  protect,
  authorizeRoles("customer"),
  createEnquiry
);

// Get all enquiries (Admin / Staff only)
router.get(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  getAllEnquiries
);

// Get single enquiry (Admin / Staff only)
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "staff"),
  getEnquiryById
);

// Update enquiry status (Admin / Staff only)
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("admin", "staff"),
  updateEnquiryStatus
);

// Delete enquiry (Admin only)
router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  deleteEnquiry
);

export default router;
