
import express from "express";
import { getDB } from "../config/db.js";

const router = express.Router();

// GET all recipes with pagination
router.get("/", async (req, res) => {
  try {
    const db = getDB();

    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const skip = Math.max(parseInt(req.query.skip) || 0, 0);

    const recipes = await db.collection("recipes")
      .find()
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db.collection("recipes").countDocuments();

    res.status(200).json({ recipes, total, skip, limit });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch recipes",
      error: error.message
    });
  }
});

// GET single recipe by ID
router.get("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid recipe ID" });
    }

    const recipe = await db.collection("recipes").findOne({ id });

    if (!recipe) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.status(200).json(recipe);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch recipe",
      error: error.message
    });
  }
});

export default router;
