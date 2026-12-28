import { Router } from "express";
import {
  forgotPassword,
  resetPassword,
} from "../controllers/passwordResetController.js";

const router = Router();

// Request a password reset email
router.post("/forgot-password", forgotPassword);

// Reset password using the token
router.post("/reset-password", resetPassword);

export default router;

