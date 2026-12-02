import mongoose from "mongoose";

const complaintSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    category: {
      type: String,
      enum: ["water", "electricity", "cleaning", "food", "wifi", "other"],
      default: "other",
    },

    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, trim: true, maxlength: 500 },

    status: {
      type: String,
      enum: ["open", "in-progress", "resolved"],
      default: "open",
    },

    adminNote: { type: String, trim: true, maxlength: 300, default: "" },
  },
  { timestamps: true },
);

const Complaint = mongoose.model("Complaint", complaintSchema);

export default Complaint;
