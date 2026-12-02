import Food from "../models/food.models.js";

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

class FoodController {
  static createFood = async (req, res) => {
    try {
      const { day, meals } = req.body;

      if (!DAYS.includes(day)) {
        return res.status(400).json({
          success: false,
          message: "Invalid day",
        });
      }

      const existingFood = await Food.findOne({ day });

      if (existingFood) {
        return res.status(409).json({
          success: false,
          message: "Menu already exists for this day",
        });
      }

      const food = await Food.create({
        day,
        meals,
      });

      return res.status(201).json({
        success: true,
        message: "Food menu created successfully",
        data: food,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  static getFood = async (req, res) => {
    try {
      const foods = await Food.find({
        isDeleted: false,
      }).lean();
      foods.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day));

      return res.status(200).json({
        success: true,
        message: "Weekly menu fetched successfully",
        data: foods,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  static getFoodDay = async (req, res) => {
    try {
      const requestedDay = req.params.day;

      const day = DAYS.find(
        (item) => item.toLowerCase() === requestedDay.toLowerCase(),
      );

      if (!day) {
        return res.status(400).json({
          success: false,
          message: "Invalid day",
        });
      }

      const food = await Food.findOne({
        day,
        isDeleted: false,
      });

      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Menu not found for this day",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Daily menu fetched successfully",
        data: food,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  static updateFood = async (req, res) => {
    try {
      const { foodId } = req.params;

      const food = await Food.findOneAndUpdate(
        {
          _id: foodId,
          isDeleted: false,
        },
        req.body,
        {
          new: true,
          runValidators: true,
        },
      );

      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Food menu not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Food menu updated successfully",
        data: food,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };

  static deleteFood = async (req, res) => {
    try {
      const { foodId } = req.params;

      const food = await Food.findOneAndUpdate(
        {
          _id: foodId,
          isDeleted: false,
        },
        {
          isDeleted: true,
          deletedAt: new Date(),
        },
        {
          new: true,
        },
      );

      if (!food) {
        return res.status(404).json({
          success: false,
          message: "Food menu not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Food menu deleted successfully",
        data: food,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  };
}

export default FoodController;
