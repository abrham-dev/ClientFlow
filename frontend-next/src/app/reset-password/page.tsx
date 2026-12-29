"use client";

import { Suspense, useRef, useState, useEffect, type SubmitEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import Link from "next/link";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Read the token from the URL
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isSubmitting = useRef(false);

    useEffect(() => {
      if (!success) return;

      const timer = setTimeout(() => {
        router.replace("/login");
      }, 1800);

      return () => clearTimeout(timer);
    },[success, router]
    )

  async function handleResetPassword(
    event: SubmitEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setError("");
    setSuccess("");

    // Check whether the reset token exists
    if (!token) {
      setError("Invalid password reset link. Please request a new one.");
      return;
    }

    // Check whether passwords match
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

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
        `${API_URL}/api/auth/reset-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            token,
            password,
            confirmPassword,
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
          data.message || "Unable to reset your password. Please try again."
        );
        return;
      }

      setSuccess(
        data.message || "Your password has been reset successfully."
      );

      // Clear the password fields
      setPassword("");
      setConfirmPassword("");

    } catch (error) {
      console.error("Reset password error:", error);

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

        {/* Page heading */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 text-center sm:text-left">
            Reset your password
          </h1>

          <p className="mt-2 text-gray-600">
            Create a new password for your ClientFlow account.
          </p>
        </div>

        {!token ? (
          <div className="mt-6">
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            >
              This password reset link is invalid or missing its token.
            </div>

            <p className="mt-6 text-center text-sm text-gray-600">
              Need a new link?{' '}
              <Link
                href="/forgot-password"
                className="font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline"
              >
                Request a new reset link
              </Link>
            </p>
          </div>
        ) : (
          <>
            {/* Reset Password form */}
            <form onSubmit={handleResetPassword} className="mt-6 space-y-4">

              {/* New Password */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700"
                >
                  New password
                </label>

                <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Enter your new password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                  disabled={loading || Boolean(success)}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              {/* Confirm Password */}
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700"
                >
                  Confirm new password
                </label>

                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={72}
                  required
                  disabled={loading || Boolean(success)}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-gray-500 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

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
                  {success} Redirecting to login...
                </div>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading || Boolean(success)}
                className="w-full rounded-lg bg-gray-900 px-4 py-2 font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Resetting password..." : "Reset password"}
              </button>

            </form>

            {/* Back to login */}
            <p className="mt-6 text-left text-sm  leading-[11px] text-gray-600">
              Remembered your password?{' '}
              <Link
                href="/login"
                className="font-semibold text-blue-600 transition-colors hover:text-blue-700 hover:underline"
              >
                Back to login
              </Link>
            </p>
          </>
        )}

      </div>
    </section>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <section className="flex min-h-screen items-start justify-center bg-gray-50 px-4 pt-8 sm:items-center sm:pt-0">
          <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-600">
            Loading password reset page...
          </div>
        </section>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}