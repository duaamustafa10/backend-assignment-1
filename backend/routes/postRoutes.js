
import express from "express";
import { getDB } from "../config/db.js";

const router = express.Router();

// GET all posts with pagination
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

    const posts = await db
      .collection("posts")
      .find()
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db
      .collection("posts")
      .countDocuments();

    res.status(200).json({
      posts,
      total,
      skip,
      limit
    });

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch posts",
      error: error.message
    });
  }
});

// GET single post by ID
router.get("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({
        message: "Invalid post ID"
      });
    }

    const post = await db
      .collection("posts")
      .findOne({ id });

    if (!post) {
      return res.status(404).json({
        message: "Post not found"
      });
    }

    res.status(200).json(post);

  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch post",
      error: error.message
    });
  }
});

export default router;
