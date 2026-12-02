import express from "express";
import {
  createBooking,
  getMyBookings,
  cancelBooking,
} from "../controller/booking.controller.js";
import { verifyStudent } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", verifyStudent, createBooking);
router.get("/my-bookings", verifyStudent, getMyBookings);
router.delete("/:id", verifyStudent, cancelBooking);

export default router;
