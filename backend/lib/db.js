import mongoose from "mongoose";

let cachedPromise = null;

const connectDb = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!cachedPromise) {
    const mongoUrl = (process.env.MONGO_URL || "")
      .trim()
      .replace(/^`|`$/g, "");

    if (!mongoUrl) {
      throw new Error("MONGO_URL environment variable is missing");
    }

    cachedPromise = mongoose
      .connect(mongoUrl)
      .then((conn) => {
        console.log("MongoDB connected successfully!");
        return conn;
      })
      .catch((error) => {
        cachedPromise = null;
        console.error("MongoDB connection failed:", error.message);
        throw error;
      });
  }

  await cachedPromise;
  return mongoose.connection;
};

export default connectDb;
