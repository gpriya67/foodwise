import express from "express";
import { chat, status } from "../controller/ai.controller.js";

const router = express.Router();

router.get("/status", status);
router.post("/chat", chat);

export default router;
