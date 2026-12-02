import mongoose from "mongoose";

const bookingSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true,
    },

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    bookingDate: {
      type: Date,
      required: true,
    },

    mealType: {
      type: String,
      enum: ["breakfast", "lunch", "dinner"],
      required: true,
    },
    status: {
      type: String,
      enum: ["booked", "served", "cancelled"],
      default: "booked",
    },
    portionSize: { type: String, default: "Regular" },
  },
  {
    timestamps: true,
  },
);

bookingSchema.index(
  { studentId: 1, bookingDate: 1, mealType: 1 },
  { unique: true },
);

const Booking = mongoose.model("Booking", bookingSchema);

export default Booking;
