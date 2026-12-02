import mongoose from "mongoose";
import Complaint from "../models/complaint.models.js";

const STATUSES = ["open", "in-progress", "resolved"];
const CATEGORIES = [
  "water",
  "electricity",
  "cleaning",
  "food",
  "wifi",
  "other",
];

export const createComplaint = async (req, res) => {
  try {
    const title = req.body?.title?.trim();
    const description = req.body?.description?.trim();
    const category = CATEGORIES.includes(req.body?.category)
      ? req.body.category
      : "other";

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    const complaint = await Complaint.create({
      studentId: req.user.id,
      category,
      title: title.slice(0, 100),
      description: description.slice(0, 500),
    });

    return res.status(201).json({
      success: true,
      message: "Complaint submitted",
      data: complaint,
    });
  } catch (error) {
    console.error("Create complaint error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to submit complaint" });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({ studentId: req.user.id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    console.error("Get my complaints error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to fetch complaints" });
  }
};

export const getAllComplaints = async (req, res) => {
  try {
    const filter = STATUSES.includes(req.query.status)
      ? { status: req.query.status }
      : {};

    const complaints = await Complaint.find(filter)
      .populate("studentId", "name phoneNumber email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: complaints.length,
      data: complaints,
    });
  } catch (error) {
    console.error("Get all complaints error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to fetch complaints" });
  }
};

export const updateComplaint = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid complaint id" });
    }

    const update = {};
    if (req.body.status !== undefined) {
      if (!STATUSES.includes(req.body.status)) {
        return res
          .status(400)
          .json({ success: false, message: "Invalid status" });
      }
      update.status = req.body.status;
    }
    if (req.body.adminNote !== undefined) {
      update.adminNote = String(req.body.adminNote).trim().slice(0, 300);
    }

    const complaint = await Complaint.findByIdAndUpdate(id, update, {
      new: true,
    });

    if (!complaint) {
      return res
        .status(404)
        .json({ success: false, message: "Complaint not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Complaint updated",
      data: complaint,
    });
  } catch (error) {
    console.error("Update complaint error:", error);
    return res
      .status(500)
      .json({ success: false, message: "Unable to update complaint" });
  }
};
