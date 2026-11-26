import "dotenv/config";
import express from "express";
import connectDB from "./config/db.js";

import publisherRoutes from "./routes/oneToMany.js";
import articleRoutes from "./routes/manyToMany.js";

const app = express();
const PORT = process.env.PORT || 3333;

app.use(express.json());

// Routes
app.use("/publishers", publisherRoutes);
app.use("/articles", articleRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    message: "Homework 13 API is running",
  });
});

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    process.exit(1);
  }
}

startServer();
