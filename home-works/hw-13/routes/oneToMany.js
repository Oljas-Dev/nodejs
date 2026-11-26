import express from "express";
import mongoose from "mongoose";
import Publisher from "../models/Publisher.js";
import Magazine from "../models/Magazine.js";

const router = express.Router();

// CREATE PUBLISHER
router.post("/", async (req, res) => {
  try {
    const { name, location } = req.body;

    if (!name || !location) {
      return res.status(400).json({
        message: "Name and location are required",
      });
    }

    const publisher = await Publisher.create({
      name,
      location,
    });

    res.status(201).json({
      message: "Publisher created successfully",
      publisher,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create publisher",
      error: error.message,
    });
  }
});

// CREATE MAGAZINE FOR PUBLISHER
router.post("/:id/magazines", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, issueNumber } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid publisher ID",
      });
    }

    if (!title || !Number.isInteger(issueNumber)) {
      return res.status(400).json({
        message: "Valid title and issue number are required",
      });
    }

    const publisher = await Publisher.findById(id);

    if (!publisher) {
      return res.status(404).json({
        message: "Publisher not found",
      });
    }

    const magazine = await Magazine.create({
      title,
      issueNumber,
      publisher: publisher._id,
    });

    res.status(201).json({
      message: "Magazine created successfully",
      magazine,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create magazine",
      error: error.message,
    });
  }
});

// GET PUBLISHER MAGAZINES
router.get("/:id/magazines", async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid publisher ID",
      });
    }

    const publisher = await Publisher.findById(id);

    if (!publisher) {
      return res.status(404).json({
        message: "Publisher not found",
      });
    }

    const magazines = await Magazine.find({
      publisher: publisher._id,
    }).populate("publisher");

    res.status(200).json({
      publisher,
      magazines,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch magazines",
      error: error.message,
    });
  }
});

export default router;
