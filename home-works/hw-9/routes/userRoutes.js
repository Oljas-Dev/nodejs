import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import authenticateJWT from "../middleware/authMiddleware.js";
import requireAdmin from "../middleware/adminMiddleware.js";
import requirePasswordChange from "../middleware/passwordMiddleware.js";

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Check whether email already exists
    const existingUser = await User.findOne({
      where: { email: normalizedEmail },
    });

    if (existingUser) {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const newUser = await User.create({
      name,
      email: normalizedEmail,
      password: hashedPassword,
    });

    res.status(201).json({
      message: "Registration successful",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    // Also handles a concurrent duplicate registration
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({
        message: "Email is already registered",
      });
    }

    res.status(500).json({
      message: "Registration failed",
      error: error.message,
    });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({
      where: {
        email: email.trim().toLowerCase(),
      },
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.status(200).json({
      message: "Login successful",
      token,
      mustChangePassword: user.mustChangePassword,
    });
  } catch (error) {
    res.status(500).json({
      message: "Login failed",
      error: error.message,
    });
  }
});

// CHANGE PASSWORD

router.post("/change-password", authenticateJWT, async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await req.user.update({
      password: hashedPassword,
      mustChangePassword: false,
    });

    res.status(200).json({
      message: "Password changed successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Password change failed",
      error: error.message,
    });
  }
});

// DELETE USER
router.post("/delete-account", authenticateJWT, async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        message: "Password is required",
      });
    }

    const isPasswordValid = await bcrypt.compare(password, req.user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    await req.user.destroy();

    res.status(200).json({
      message: "Account deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Account deletion failed",
      error: error.message,
    });
  }
});

// ADMIN ACCESS
router.get(
  "/admin",
  authenticateJWT,
  requirePasswordChange,
  requireAdmin,
  (req, res) => {
    res.status(200).json({
      message: "Welcome to the admin panel!",
      user: {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
      },
    });
  },
);

// CHANGE EMAIL
router.post(
  "/change-email",
  authenticateJWT,
  requirePasswordChange,
  async (req, res) => {
    try {
      const { newEmail, password } = req.body;

      if (!newEmail || !password) {
        return res.status(400).json({
          message: "Email and password are required",
        });
      }

      const normalizedEmail = newEmail.trim().toLowerCase();

      // Check email format
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(normalizedEmail)) {
        return res.status(400).json({
          message: "Invalid email format",
        });
      }

      // Verify current password
      const isPasswordValid = await bcrypt.compare(password, req.user.password);

      if (!isPasswordValid) {
        return res.status(401).json({
          message: "Incorrect password",
        });
      }

      // Check email uniqueness
      const existingUser = await User.findOne({
        where: {
          email: normalizedEmail,
        },
      });

      if (existingUser) {
        return res.status(409).json({
          message: "Email is already registered",
        });
      }

      // Update email
      await req.user.update({
        email: normalizedEmail,
      });

      res.status(200).json({
        message: "Email updated successfully",
        email: req.user.email,
      });
    } catch (error) {
      if (error.name === "SequelizeUniqueConstraintError") {
        return res.status(409).json({
          message: "Email is already registered",
        });
      }

      res.status(500).json({
        message: "Email update failed",
        error: error.message,
      });
    }
  },
);

export default router;
