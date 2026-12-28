"use client";

import { useState, useRef, type SubmitEvent } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isSubmitting = useRef(false);

  async function handleForgotPassword(
    event: SubmitEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    // Prevent duplicate submissions
    if (isSubmitting.current) {
      return;
    }

    isSubmitting.current = true;
    setLoading(true);

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL;

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const response = await fetch(
        `${API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
          }),
        }
      );

      let data: { message?: string } = {};

      try {
        data = await response.json();
      } catch {
        setError(
          "The server returned an unexpected response. Please try again."
        );
        return;
      }

      if (!response.ok) {
        setError(
          data.message || "Unable to process your request. Please try again."
        );
        return;
      }

      setSuccess(
        data.message ||
          "If an account exists with this email, you will receive a password reset link."
      );
    } catch (error) {
      console.error("Forgot password error:", error);

      setError(
        "Unable to connect to the server. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
      isSubmitting.current = false;
    }
  }

  return (
    <div className="w-full">

      {/* Page heading */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-primary sm:text-3xl">
          Forgot your password?
        </h1>

        <p className="mt-2 text-sm text-muted">
          Enter your email address and we will send you a link to reset your
          password.
        </p>
      </div>

      {/* Forgot Password form */}
      <form onSubmit={handleForgotPassword} className="space-y-6">

        {/* Email */}
        <div>
          <label
            htmlFor="email"
            className="mb-2 block text-sm font-medium text-foreground"
          >
            Email address
          </label>

          <input
            type="email"
            id="email"
            name="email"
            placeholder="example@email.com"
            autoComplete="email"
            autoCapitalize="none"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-secondary focus:ring-2 focus:ring-secondary/20"
          />
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            aria-live="assertive"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Success message */}
        {success && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
          >
            {success}
          </div>
        )}

        {/* Submit button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-secondary px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-secondary/90 focus:outline-none focus:ring-2 focus:ring-secondary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Sending reset link..." : "Send reset link"}
        </button>

      </form>

      {/* Back to login */}
      <div className="mt-6 text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-secondary transition hover:underline"
        >
          Back to login
        </Link>
      </div>

    </div>
  );
}