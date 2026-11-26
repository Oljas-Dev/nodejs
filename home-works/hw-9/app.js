import express from "express";
import sequelize from "./config/db.js";
import dotenv from "dotenv/config";
import Book from "./models/book.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();
const PORT = process.env.PORT || 3333;

// Middleware
app.use(express.json());
app.use("/", userRoutes);

// GET - Get all books
app.get("/books", async (req, res) => {
  try {
    const books = await Book.findAll();

    res.status(200).json(books);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch books",
      error: error.message,
    });
  }
});

// POST - Create a new book
app.post("/books", async (req, res) => {
  try {
    const { title, author, year } = req.body;

    if (!title || !author || !Number.isInteger(year)) {
      return res.status(400).json({
        message: "Title, author and valid year are required",
      });
    }

    const newBook = await Book.create({
      title,
      author,
      year,
    });

    res.status(201).json(newBook);
  } catch (error) {
    res.status(500).json({
      message: "Failed to create book",
      error: error.message,
    });
  }
});

// PUT - Update a book
app.put("/books/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, author, year } = req.body;

    const book = await Book.findByPk(id);

    if (!book) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    await book.update({
      title,
      author,
      year,
    });

    res.status(200).json(book);
  } catch (error) {
    res.status(500).json({
      message: "Failed to update book",
      error: error.message,
    });
  }
});

// DELETE - Delete a book
app.delete("/books/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const deletedRows = await Book.destroy({
      where: { id },
    });

    if (!deletedRows) {
      return res.status(404).json({
        message: "Book not found",
      });
    }

    res.status(200).json({
      message: "Book deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete book",
      error: error.message,
    });
  }
});

// Start server
async function startServer() {
  try {
    await sequelize.authenticate();

    console.log("Database connection established!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to connect to database:", error.message);
  }
}

startServer();
