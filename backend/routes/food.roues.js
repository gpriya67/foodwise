import express from "express";
import FoodController from "../controller/food.controller.js";

const router = express.Router();

router.post("/foods", FoodController.createFood);

router.get("/foods/weekly", FoodController.getFood);
router.get("/foods/day/:day", FoodController.getFoodDay);
router.put("/foods/:foodId", FoodController.updateFood);
router.delete("/foods/:foodId", FoodController.deleteFood);

export default router;
