import express from "express";

import {
  protect,
  authorizeRoles,
} from "../middleware/authMiddleware.js";

import {
  createNotification,
  getMyNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from "../controllers/notificationController.js";

const router = express.Router();

// Admin / Staff: Create notification
router.post(
  "/",
  protect,
  authorizeRoles("admin", "staff"),
  createNotification
);

// Customer / Admin / Staff: Get own notifications
router.get(
  "/my",
  protect,
  getMyNotifications
);

// Mark all notifications as read
router.patch(
  "/read-all",
  protect,
  markAllNotificationsAsRead
);

// Mark one notification as read
router.patch(
  "/:id/read",
  protect,
  markNotificationAsRead
);

// Delete own notification
router.delete(
  "/:id",
  protect,
  deleteNotification
);

export default router;
