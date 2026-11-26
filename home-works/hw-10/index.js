import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3333;
const JWT_SECRET = process.env.JWT_SECRET;

app.use(express.json());

// Temporary database
let users = [];

// Create test users
async function initializeUsers() {
  users = [
    {
      id: 1,
      username: "oljas",
      email: "oljas@example.com",
      password: await bcrypt.hash("user123", 10),
      role: "user",
    },
    {
      id: 2,
      username: "admin",
      email: "admin@example.com",
      password: await bcrypt.hash("admin123", 10),
      role: "admin",
    },
  ];
}

// Generate JWT
function generateToken(user) {
  return jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: "15m" },
  );
}

// Authentication middleware
function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Access token is required",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}

// Admin authorization middleware
function authorizeRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    next();
  };
}

// {
//   "name": "John",
//   "email": "john@example.com",
//   "password": "password123"
// }

// LOGIN
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = users.find((user) => user.email === email.toLowerCase());

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user);

    res.status(200).json({
      message: "Login successful",
      token,
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
    });
  }
});

// ASSIGNMENT 1: UPDATE EMAIL
app.put("/update-email", authenticateJWT, (req, res) => {
  const { newEmail } = req.body;

  if (!newEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    return res.status(400).json({
      message: "Please provide a valid email",
    });
  }

  const user = users.find((user) => user.id === req.user.id);

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  const normalizedEmail = newEmail.toLowerCase();

  const emailExists = users.some(
    (user) => user.email === normalizedEmail && user.id !== req.user.id,
  );

  if (emailExists) {
    return res.status(409).json({
      message: "Email is already taken",
    });
  }

  user.email = normalizedEmail;

  res.status(200).json({
    message: "Email updated successfully",
    user: {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  });
});

// ASSIGNMENT 2: DELETE ACCOUNT
app.delete("/delete-account", authenticateJWT, (req, res) => {
  const userExists = users.some((user) => user.id === req.user.id);

  if (!userExists) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  users = users.filter((user) => user.id !== req.user.id);

  res.status(200).json({
    message: "Account deleted successfully",
  });
});

// ASSIGNMENT 3: UPDATE USER ROLE
app.put("/update-role", authenticateJWT, authorizeRole("admin"), (req, res) => {
  const { userId, newRole } = req.body;

  if (!["user", "admin"].includes(newRole)) {
    return res.status(400).json({
      message: "Invalid role",
    });
  }

  const user = users.find((user) => user.id === Number(userId));

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  user.role = newRole;

  res.status(200).json({
    message: "User role updated successfully",
    user: {
      id: user.id,
      username: user.username,
      role: user.role,
    },
  });
});

// ASSIGNMENT 4: REFRESH TOKEN
app.post("/refresh-token", (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      message: "Access token is required",
    });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    const user = users.find((user) => user.id === decoded.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const newToken = generateToken(user);

    res.status(200).json({
      message: "Token refreshed successfully",
      token: newToken,
    });
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
});

// Start server
async function startServer() {
  await initializeUsers();

  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

startServer();
