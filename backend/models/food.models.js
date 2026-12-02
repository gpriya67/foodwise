import mongoose from "mongoose";

const mealItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      default: "",
    },
  },
  { _id: false },
);

const foodSchema = new mongoose.Schema(
  {
    day: {
      type: String,
      required: true,
      unique: true,
      enum: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
    },

    meals: {
      breakfast: {
        type: [mealItemSchema],
        default: [],
      },

      lunch: {
        type: [mealItemSchema],
        default: [],
      },

      dinner: {
        type: [mealItemSchema],
        default: [],
      },
    },

    isDeleted: {
      type: Boolean,
      default: false,
    },

    deletedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true },
);

const Food = mongoose.model("Food", foodSchema);

export default Food;
