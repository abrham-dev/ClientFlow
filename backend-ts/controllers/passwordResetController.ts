import type {Request, Response} from "express";
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import {z} from "zod";
import prisma from "../lib/prisma.js";
import { sendPasswordResetEmail } from "../services/emailService.js";

// --------------------------------------------------
// Validation schemas
// --------------------------------------------------

const forgotPasswordSchema = z.object({
  email: z.email().trim().toLowerCase(),
});

const resetPasswordSchema = z
  .object({
    token: z.string().length(64).regex(/^[a-f0-9]+$/),
    password: z.string().min(8).max(72),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

  // --------------------------------------------------
// Helper functions
// --------------------------------------------------

function generateResetToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

function hashResetToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

const GENERIC_RESPONSE =
  "If an account exists with this email, you will receive a password reset link.";

// --------------------------------------------------
// Forgot Password Controller
// --------------------------------------------------

export async function forgotPassword(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // 1. Validate email
    const validation = forgotPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        message: "Please provide a valid email address.",
      });
      return;
    }

    const { email } = validation.data;

    // 2. Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // 3. Do not reveal whether the account exists
    if (!user || !user.email) {
      res.status(200).json({
        message: GENERIC_RESPONSE,
      });
      return;
    }

    // 4. Generate reset token
    const resetToken = generateResetToken();

    // 5. Hash the token
    const tokenHash = hashResetToken(resetToken);

    // 6. Set expiration to 15 minutes
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // 7. Save or update the user's reset token
    await prisma.passwordResetToken.upsert({
      where: {
        userId: user.id,
      },
      update: {
        tokenHash,
        expiresAt,
        createdAt: new Date(),
      },
      create: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    // 8. Build password reset URL
    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      throw new Error("FRONTEND_URL is not configured.");
    }

    //builds the full clickable URL string 
    // (http://localhost:3000/reset-p// ssword?token=...) to 
    // paste into the email so the user can open that page later when they
    //  click it.

    const resetUrl = new URL("/reset-password", frontendUrl);
    resetUrl.searchParams.set("token", resetToken);

    // 9. Send reset email
    try {
      await sendPasswordResetEmail({
        email: user.email,
        username: user.username,
        resetUrl: resetUrl.toString(),
      });
    } catch (error) {
      // Remove the token if email delivery fails
      await prisma.passwordResetToken.deleteMany({
        where: {
          userId: user.id,
          tokenHash,
        },
      });

      throw error;
    }

    // 10. Return generic response
    res.status(200).json({
      message: GENERIC_RESPONSE,
    });
  } catch (error) {
    console.error("Forgot password error:", error);

    res.status(500).json({
      message: "Unable to process your request. Please try again later.",
    });
  }
}

export async function resetPassword(
  req: Request,
  res: Response
): Promise<void> {
  try {
    // 1. Validate incoming data
    const validation = resetPasswordSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        message: "Invalid password reset information.",
      });
      return;
    }

    const { token, password } = validation.data;

    // 2. Hash the received token
    const tokenHash = hashResetToken(token);

    // 3. Find the matching reset token
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: {
        tokenHash,
      },
    });

    // 4. Check whether the token exists and has not expired
    if (!resetRecord || resetRecord.expiresAt <= new Date()) {
      res.status(400).json({
        message: "This password reset link is invalid or has expired.",
      });
      return;
    }

    // 5. Hash the new password
    const passwordHash = await bcrypt.hash(password, 12);

    // 6. Consume the token and update the password atomically
    const resetSuccessful = await prisma.$transaction(async (tx) => {
      const now = new Date();

      const deletedToken = await tx.passwordResetToken.deleteMany({
        where: {
          id: resetRecord.id,
          tokenHash,
          expiresAt: {
            gt: now,
          },
        },
      });

      // Prevent reuse of an already-consumed token
      if (deletedToken.count !== 1) {
        return false;
      }

      await tx.user.update({
        where: {
          id: resetRecord.userId,
        },
        data: {
          password: passwordHash,
        },
      });

      return true;
    });

    if (!resetSuccessful) {
      res.status(400).json({
        message: "This password reset link is invalid or has expired.",
      });
      return;
    }

    // 7. Return success
    res.status(200).json({
      message: "Your password has been reset successfully.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    res.status(500).json({
      message: "Unable to reset your password. Please try again later.",
    });
  }
}

