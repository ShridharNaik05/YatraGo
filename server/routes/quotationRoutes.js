import express from "express";
import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  createQuotation,
  getAllQuotations,
  getMyQuotations,
  getQuotationById,
  updateQuotation,
  sendQuotation,
  respondToQuotation,
} from "../controllers/quotationController.js";

const router = express.Router();

// Create quotation (Admin / Staff only)
router.post(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  createQuotation
);

// Get all quotations (Admin / Staff only)
router.get(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  getAllQuotations
);

// Get logged-in customer's quotations
router.get(
  "/my",
  protect,
  authorizeRoles("customer"),
  getMyQuotations
);

// Get single quotation (Admin / Staff only)
router.get(
  "/:id",
  protect,
  authorizeRoles("admin", "staff"),
  getQuotationById
);

// Update quotation (Admin / Staff only)
router.patch(
  "/:id",
  protect,
  authorizeRoles("admin", "staff"),
  updateQuotation
);

// Send quotation (Admin / Staff only)
router.patch(
  "/:id/send",
  protect,
  authorizeRoles("admin", "staff"),
  sendQuotation
);

// Customer accepts or rejects quotation
router.patch(
  "/:id/respond",
  protect,
  authorizeRoles("customer"),
  respondToQuotation
);

export default router;
