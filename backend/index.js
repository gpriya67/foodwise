import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDb from "./lib/db.js";

import foodRoutes from "./routes/food.roues.js";
import authRoutes from "./routes/auth.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import aiRoutes from "./routes/ai.routes.js";
import complaintRoutes from "./routes/complaint.routes.js";

const app = express();

// Allowed frontend domains
const allowedOrigins = [
  "http://localhost:5173",
  "https://foodwise-6kp7.vercel.app", // current frontend (the one in your error)
  "https://foodwise-nw3r.vercel.app",
  // Optional extras from env: FRONTEND_URLS=https://a.vercel.app,https://b.vercel.app
  ...(process.env.FRONTEND_URLS
    ? process.env.FRONTEND_URLS.split(",").map((url) => url.trim())
    : []),
];

// CORS configuration
const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (Postman, curl, server-to-server)
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    console.warn("Blocked by CORS:", origin);
    // Return false instead of throwing, so it doesn't become a 500 error
    return callback(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  optionsSuccessStatus: 204,
};

// CORS must come first. It also handles OPTIONS preflight requests.
app.use(cors(corsOptions));

// Middleware
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// Connect to DB (cached, so it works on serverless where there's no long-running server)
let dbPromise = null;
app.use(async (req, res, next) => {
  try {
    if (!dbPromise) dbPromise = connectDb();
    await dbPromise;
    next();
  } catch (error) {
    dbPromise = null; // allow retry on next request
    console.error("DB connection failed:", error.message);
    res.status(500).json({ message: "Database connection failed" });
  }
});

// Health check (handy for testing the deployment)
app.get("/", (req, res) => {
  res.json({ status: "ok", message: "FoodWise API running" });
});

// API routes
app.use("/api/v1", foodRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/bookings", bookingRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/ai", aiRoutes);
app.use("/api/v1/complaints", complaintRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack || err.message);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

// Start the server only when running locally (Vercel handles this itself)
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

// Required for Vercel
export default app;