import express from "express";
import mongoose from "mongoose";
import Tag from "../models/Tag.js";
import Article from "../models/Article.js";

const router = express.Router();

// CREATE TAG
router.post("/tags", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Tag name is required",
      });
    }

    const tag = await Tag.create({
      name: name.trim(),
    });

    res.status(201).json({
      message: "Tag created successfully",
      tag,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "This tag already exists",
      });
    }

    res.status(500).json({
      message: "Failed to create tag",
      error: error.message,
    });
  }
});

// CREATE ARTICLE WITH TAGS
router.post("/", async (req, res) => {
  try {
    const { title, content, tags } = req.body;

    if (!title || !content || !Array.isArray(tags) || tags.length === 0) {
      return res.status(400).json({
        message: "Title, content and tags are required",
      });
    }

    // Validate tag IDs
    if (!tags.every((id) => mongoose.Types.ObjectId.isValid(id))) {
      return res.status(400).json({
        message: "One or more tag IDs are invalid",
      });
    }

    // Find existing tags
    const foundTags = await Tag.find({
      _id: { $in: tags },
    });

    if (foundTags.length !== new Set(tags).size) {
      return res.status(404).json({
        message: "One or more tags were not found",
      });
    }

    // Create article
    const article = await Article.create({
      title,
      content,
      tags: foundTags.map((tag) => tag._id),
    });

    // Update tags with article reference
    await Tag.updateMany(
      { _id: { $in: foundTags.map((tag) => tag._id) } },
      { $addToSet: { articles: article._id } },
    );

    const populatedArticle = await Article.findById(article._id).populate(
      "tags",
    );

    res.status(201).json({
      message: "Article created successfully",
      article: populatedArticle,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create article",
      error: error.message,
    });
  }
});

// GET ALL ARTICLES WITH TAGS
router.get("/", async (req, res) => {
  try {
    const articles = await Article.find().populate("tags");

    res.status(200).json(articles);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch articles",
      error: error.message,
    });
  }
});

// GET ARTICLE BY ID WITH TAGS
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid article ID",
      });
    }

    const article = await Article.findById(id).populate("tags");

    if (!article) {
      return res.status(404).json({
        message: "Article not found",
      });
    }

    res.status(200).json(article);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch article",
      error: error.message,
    });
  }
});

export default router;
