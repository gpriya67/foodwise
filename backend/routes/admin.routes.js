import express from "express";
import { verifyStudent, adminOnly } from "../middleware/auth.middleware.js";
import {
  getAllBookings,
  updateBookingStatus,
} from "../controller/admin.controller.js";

const router = express.Router();

router.get("/bookings", verifyStudent, adminOnly, getAllBookings);
router.patch(
  "/bookings/:id/status",
  verifyStudent,
  adminOnly,
  updateBookingStatus,
);

export default router;
