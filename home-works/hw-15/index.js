import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";

const app = express();
const PORT = 3000;

// Create an HTTP server using Express
const httpServer = createServer(app);

// Attach Socket.IO to the HTTP server
const io = new Server(httpServer);

// Serve static files from the public folder
app.use(express.static("public"));

// Handle new socket connections
io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Handle incoming messages
  socket.on("chat message", (message, callback) => {
    console.log("Message received:", message);

    // Send an acknowledgement back to this client
    if (typeof callback === "function") {
      callback({
        success: true,
        message: "Your message was received by the server!",
        originalMessage: message,
      });
    }
  });

  // Handle disconnection
  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Start the HTTP server
httpServer.listen(PORT, () => {
  console.log(`Server is running at http://localhost:${PORT}`);
});
