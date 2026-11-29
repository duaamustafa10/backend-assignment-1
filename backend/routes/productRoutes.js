
import express from "express";
import { getDB } from "../config/db.js";

const router = express.Router();

// GET all products with pagination
router.get("/", async (req, res) => {
  try {
    const db = getDB();

    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const skip = Math.max(parseInt(req.query.skip) || 0, 0);

    const products = await db
      .collection("products")
      .find()
      .skip(skip)
      .limit(limit)
      .toArray();

    const total = await db.collection("products").countDocuments();

    res.status(200).json({
      products,
      total,
      skip,
      limit
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message
    });
  }
});

// GET single product by ID
router.get("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await db.collection("products").findOne({ id });

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch product",
      error: error.message
    });
  }
});

// POST create a new product
router.post("/", async (req, res) => {
  try {
    const db = getDB();
    const { title, description, price, category, thumbnail } = req.body;

    if (!title || price === undefined || !Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        message: "Valid title and price are required"
      });
    }

    const lastProduct = await db
      .collection("products")
      .find()
      .sort({ id: -1 })
      .limit(1)
      .toArray();

    const newProduct = {
      id: lastProduct.length ? lastProduct[0].id + 1 : 1,
      title,
      description: description || "",
      price: Number(price),
      category: category || "general",
      thumbnail: thumbnail || ""
    };

    await db.collection("products").insertOne(newProduct);

    res.status(201).json({
      message: "Product created successfully",
      product: newProduct
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create product",
      error: error.message
    });
  }
});

// PUT update complete product
router.put("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);
    const { title, description, price, category, thumbnail } = req.body;

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    if (!title || price === undefined || !Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({
        message: "Valid title and price are required"
      });
    }

    const updatedProduct = {
      title,
      description: description || "",
      price: Number(price),
      category: category || "general",
      thumbnail: thumbnail || ""
    };

    const result = await db.collection("products").updateOne(
      { id },
      { $set: updatedProduct }
    );

    if (!result.matchedCount) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product updated successfully",
      product: { id, ...updatedProduct }
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update product",
      error: error.message
    });
  }
});

// PATCH partially update product
router.patch("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);
    const { title, description, price, category, thumbnail } = req.body;

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const updates = {};

    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (price !== undefined) {
      if (!Number.isFinite(Number(price)) || Number(price) < 0) {
        return res.status(400).json({ message: "Invalid price" });
      }
      updates.price = Number(price);
    }
    if (category !== undefined) updates.category = category;
    if (thumbnail !== undefined) updates.thumbnail = thumbnail;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Provide at least one field to update" });
    }

    const result = await db.collection("products").updateOne(
      { id },
      { $set: updates }
    );

    if (!result.matchedCount) {
      return res.status(404).json({ message: "Product not found" });
    }

    const product = await db.collection("products").findOne({ id });

    res.status(200).json({
      message: "Product updated successfully",
      product
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update product",
      error: error.message
    });
  }
});

// DELETE product
router.delete("/:id", async (req, res) => {
  try {
    const db = getDB();
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: "Invalid product ID" });
    }

    const result = await db.collection("products").deleteOne({ id });

    if (!result.deletedCount) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({
      message: "Product deleted successfully",
      id
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete product",
      error: error.message
    });
  }
});

export default router;
