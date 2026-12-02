import mongoose from "mongoose";
import Booking from "../models/booking.models.js";

const STATUSES = ["booked", "served", "cancelled"];

export const getAllBookings = async (req, res) => {
  try {
    const { date } = req.query;
    const filter = {};

    if (date) {
      const start = new Date(`${date}T00:00:00.000Z`);
      if (!isNaN(start.getTime())) {
        const end = new Date(start);
        end.setUTCDate(end.getUTCDate() + 1);
        filter.bookingDate = { $gte: start, $lt: end };
      }
    }

    const bookings = await Booking.find(filter)
      .populate("studentId", "name email phoneNumber")
      .sort({ createdAt: -1 })
      .lean();

    const result = bookings.map((b) => ({
      ...b,
      status: b.status || "booked",
    }));

    res.json({ success: true, bookings: result });
  } catch (err) {
    console.error("Admin bookings error:", err);
    res
      .status(500)
      .json({ success: false, message: "Failed to load bookings" });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid booking id" });
    }

    if (!STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${STATUSES.join(", ")}`,
      });
    }

    if (!Booking.schema.path("status")) {
      return res.status(500).json({
        success: false,
        message:
          "Booking model has no 'status' field. Add it to booking.models.js",
      });
    }

    const existing = await Booking.findById(id).select("status").lean();
    if (!existing) {
      return res
        .status(404)
        .json({ success: false, message: "Booking not found" });
    }

    if (existing.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cancelled bookings can't be changed",
      });
    }

    const booking = await Booking.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true },
    ).select("status");

    res.json({ success: true, booking });
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({
      success: false,
      message: err.message || "Failed to update status",
    });
  }
};
