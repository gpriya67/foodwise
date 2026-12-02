import crypto from "crypto";
import mongoose from "mongoose";
import User from "../models/user.models.js";
import Booking from "../models/booking.models.js";
import BookingCancellation from "../models/bookingCancellation.models.js";

const generateToken = () =>
  `FW-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

const MEAL_CUTOFFS = {
  breakfast: { hour: 7, minute: 0 },
  lunch: { hour: 11, minute: 30 },
  dinner: { hour: 18, minute: 0 },
};

export const createBooking = async (req, res) => {
  try {
    const { bookingDate, mealType } = req.body;

    if (!bookingDate || !mealType) {
      return res.status(400).json({
        success: false,
        message: "Booking date and meal type are required",
      });
    }

    const validMealTypes = ["breakfast", "lunch", "dinner"];

    if (!validMealTypes.includes(mealType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid meal type",
      });
    }

    const date = new Date(bookingDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking date",
      });
    }

    const studentId = req.user.id;

    if (!studentId) {
      return res.status(401).json({
        success: false,
        message: "Student authentication required",
      });
    }

    const student = await User.findById(studentId);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const booking = await Booking.create({
      token: generateToken(),
      studentId: student._id,
      bookingDate: date,
      mealType,
    });

    return res.status(201).json({
      success: true,
      message: "Meal booked successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Create booking error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "You have already booked this meal",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to book meal",
    });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;
    const reason = req.body?.reason?.trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking id",
      });
    }

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: "Cancel reason is required",
      });
    }

    const booking = await Booking.findOne({
      _id: id,
      studentId: req.user.id,
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const d = booking.bookingDate;
    const cutoff = MEAL_CUTOFFS[booking.mealType];
    const cutoffTime = new Date(
      d.getUTCFullYear(),
      d.getUTCMonth(),
      d.getUTCDate(),
      cutoff.hour,
      cutoff.minute,
    );

    if (new Date() >= cutoffTime) {
      return res.status(400).json({
        success: false,
        message: "Cancellation window closed for this meal",
      });
    }

    await BookingCancellation.create({
      studentId: booking.studentId,
      token: booking.token,
      bookingDate: booking.bookingDate,
      mealType: booking.mealType,
      reason: reason.slice(0, 200),
    });

    await booking.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
    });
  } catch (error) {
    console.error("Cancel booking error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to cancel booking",
    });
  }
};

export const getMyBookings = async (req, res) => {
  try {
    const now = new Date();
    const startOfToday = new Date(
      Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
    );

    const bookings = await Booking.find({
      studentId: req.user.id,
      bookingDate: { $gte: startOfToday },
    })
      .populate("studentId", "name phoneNumber email")
      .sort({ bookingDate: 1 });

    return res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings,
    });
  } catch (error) {
    console.error("Get my bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch bookings",
    });
  }
};
