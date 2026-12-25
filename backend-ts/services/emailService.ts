import { Resend } from "resend";

// --------------------------------------------------
// Email configuration
// --------------------------------------------------

interface PasswordResetEmailOptions {
  email: string;
  username: string;
  resetUrl: string;
}

// --------------------------------------------------
// HTML escaping helper
// --------------------------------------------------

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

   return entities[character] ?? character;
  });
}

// --------------------------------------------------
// Send Password Reset Email
// --------------------------------------------------

export async function sendPasswordResetEmail({
  email,
  username,
  resetUrl,
}: PasswordResetEmailOptions): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.EMAIL_FROM;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured.");
  }

  if (!fromEmail) {
    throw new Error("EMAIL_FROM is not configured.");
  }

  const resend = new Resend(apiKey);

  const safeName = escapeHtml(username);
  const safeResetUrl = escapeHtml(resetUrl);

  const { data, error } = await resend.emails.send({
    from: fromEmail,
    to: email,
    subject: "Reset Your Clientflow Password",

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px;">

        <h2 style="color: #17324d;">
          Reset Your Clientflow Password
        </h2>

        <p>Hello ${safeName},</p>

        <p>
          We received a request to reset your Clienflow account password.
        </p>

        <p>
          Click the button below to create a new password.
        </p>

        <a
          href="${safeResetUrl}"
          style="
            display: inline-block;
            background-color: #17324d;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: bold;
          "
        >
          Reset Password
        </a>

        <p style="margin-top: 25px;">
          This link expires in 15 minutes.
        </p>

        <p>
          If you did not request a password reset, you can safely ignore this email.
        </p>

        <p>
          Best regards,<br />
          Clientflow Team
        </p>

      </div>
    `,

    text: `
Hello ${username},

We received a request to reset your Clientflow account password.

Use the following link to reset your password:

${resetUrl}

This link expires in 15 minutes.

If you did not request a password reset, you can safely ignore this email.

clientflow Team
    `,
  });

  if (error) {
    throw new Error(`Failed to send password reset email: ${error.message}`);
  }

  if (!data?.id) {
    throw new Error("Email provider did not confirm the email submission.");
  }
}

