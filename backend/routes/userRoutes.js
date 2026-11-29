
import express from "express";
import { getDB } from "../config/db.js";

const router = express.Router();

// GET all users with pagination
router.get("/", async (req, res) => {
  try {
    const db = getDB();

    const limit = Math.min(
      Math.max(parseInt(req.query.limit) || 10, 1),
      100
    );

    const skip = Math.max(
      parseInt(req.query.skip) || 0,
      0
    );

    const users = await db
      .collection("users")
      .find()
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db
      .collection("users")
      .countDocuments();

    res.status(200).json({
      users,
      total,
      skip,
      limit
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch users",
      error: error.message
    });
  }
});

// GET single user by ID
router.get("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "Invalid user ID"
      });
    }

    const user = await db
      .collection("users")
      .findOne({ id });

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json(user);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch user",
      error: error.message
    });
  }
});

export default router;
