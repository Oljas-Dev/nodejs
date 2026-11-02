import express from "express";
import connection from "./db.js";

const app = express();
const PORT = 3000;

app.use(express.json());

// GET
app.get("/", (req, res, next) => {
  try {
    res.status(200).send("Hello, World!!");
  } catch (error) {
    next(error);
  }
});

// GET Products
app.get("/products", (req, res) => {
  const query = `SELECT * FROM products`;

  connection.query(query, (err, results) => {
    if (err) {
      console.error("error fetching products:", err.stack);
      res.status(500).send("error fetching products");
      return;
    }
    res.json(results);
  });
});

// POST
app.post("/", (req, res, next) => {
  try {
    const data = req.body;

    if (!data || Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "Request body is empty",
      });
    }

    res.status(201).json({
      message: "Data received successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
});

// POST /products
app.post("/products", (req, res) => {
  const { name, price } = req.body;

  const query = "INSERT INTO products (name, price) VALUES (?, ?)";

  connection.query(query, [name, price], (err, results) => {
    if (err) {
      console.error("Error adding product:", err.stack);
      res.status(500).send("Error adding product");
      return;
    }
    res.status(201).send("Product added successfully");
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);

  res.status(500).json({
    message: "Internal Server Error",
  });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
