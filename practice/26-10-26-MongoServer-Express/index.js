import express from "express";
import "dotenv/config";
import { connectToDatabase } from "./db/config.js";

const app = express();

app.use(express.json());

const host = process.env.HOST;
const port = process.env.PORT;

connectToDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server is running on http://${host}:${port}`);
    });
  })
  .catch((err) => {
    console.error(
      "Failed to start the server due to mongoDB connection issue",
      err,
    );
  });
