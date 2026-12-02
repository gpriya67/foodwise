import express from "express";

import {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  updateComplaint,
} from "../controller/complaint.controller.js";

import { verifyStudent, adminOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", verifyStudent, createComplaint);
router.get("/my", verifyStudent, getMyComplaints);

router.get("/", verifyStudent, adminOnly, getAllComplaints);
router.patch("/:id", verifyStudent, adminOnly, updateComplaint);

export default router;
