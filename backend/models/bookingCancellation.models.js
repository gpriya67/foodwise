import mongoose from "mongoose";

const bookingCancellationSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    token: String,
    bookingDate: Date,
    mealType: String,
    reason: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200,
    },
  },
  { timestamps: true },
);

const BookingCancellation = mongoose.model(
  "BookingCancellation",
  bookingCancellationSchema,
);

export default BookingCancellation;
