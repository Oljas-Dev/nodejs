import "dotenv/config";
import express from "express";
import { ObjectId } from "mongodb";
import { connectToDatabase, getDB } from "./db/index.js";

const app = express();
const PORT = process.env.PORT || 3333;

app.use(express.json());

// Validate MongoDB ObjectId
function isValidId(id) {
  return ObjectId.isValid(id) && id.length === 24;
}

// CREATE PRODUCT
app.post("/products", async (req, res) => {
  try {
    const { name, price, description } = req.body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof description !== "string" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      return res.status(400).json({
        message: "Please provide a valid name, price and description",
      });
    }

    const products = getDB().collection("products");

    const newProduct = {
      name: name.trim(),
      price,
      description: description.trim(),
    };

    const result = await products.insertOne(newProduct);

    res.status(201).json({
      message: "Product created successfully",
      product: {
        _id: result.insertedId,
        ...newProduct,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to create product",
      error: error.message,
    });
  }
});

// GET ALL PRODUCTS
app.get("/products", async (req, res) => {
  try {
    const products = getDB().collection("products");

    const result = await products.find().toArray();

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch products",
      error: error.message,
    });
  }
});

// GET PRODUCT BY ID
app.get("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const products = getDB().collection("products");

    const product = await products.findOne({
      _id: new ObjectId(id),
    });

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch product",
      error: error.message,
    });
  }
});

// UPDATE PRODUCT
app.put("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, price, description } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const updateData = {};

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Invalid product name",
        });
      }
      updateData.name = name.trim();
    }

    if (price !== undefined) {
      if (!Number.isFinite(price) || price < 0) {
        return res.status(400).json({
          message: "Invalid product price",
        });
      }
      updateData.price = price;
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          message: "Invalid product description",
        });
      }
      updateData.description = description.trim();
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        message: "Provide at least one field to update",
      });
    }

    const products = getDB().collection("products");

    const result = await products.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData },
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const updatedProduct = await products.findOne({
      _id: new ObjectId(id),
    });

    res.status(200).json({
      message: "Product updated successfully",
      product: updatedProduct,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update product",
      error: error.message,
    });
  }
});

// DELETE PRODUCT
app.delete("/products/:id", async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidId(id)) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const products = getDB().collection("products");

    const result = await products.deleteOne({
      _id: new ObjectId(id),
    });

    if (result.deletedCount === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete product",
      error: error.message,
    });
  }
});

// Start server only after successful database connection
async function startServer() {
  try {
    await connectToDatabase();

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
