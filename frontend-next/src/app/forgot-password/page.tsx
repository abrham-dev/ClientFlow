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
   <section className="flex min-h-dvh items-center justify-center bg-gray-50 px-4 pt-12 pb-8 sm:items-center sm:py-12">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6">

        {/* Forgot password heading */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 text-center sm:text-left sm:text-3xl">
            Forgot your password?
          </h1>

          <p className="mt-2 text-gray-600">
            Enter your email address and we will send you a link to reset your password.
          </p>
        </div>

        {/* Forgot password form */}
        <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">

          {/* Error message */}
          {error && (
            <div
              role="alert"
              aria-live="assertive"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Success message */}
          {success && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-lg bg-green-50 p-3 text-sm text-green-700"
            >
              {success}
            </div>
          )}

          {/* Email field */}
          <div>
            <label
              htmlFor="email"
              className="block text-sm font-medium text-gray-700"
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
              disabled={loading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Sending reset link..." : "Send reset link"}
          </button>

        </form>

        {/* Back to login link */}
        <p className="mt-6 text-center text-sm text-gray-600">
          Remembered your password?{' '}
          <Link
            href="/login"
            className="font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline"
          >
            Back to login
          </Link>
        </p>

      </div>
    </section>
  );
}