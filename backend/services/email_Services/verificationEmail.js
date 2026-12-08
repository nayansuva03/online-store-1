import { BrevoClient } from "@getbrevo/brevo";
import "dotenv/config";

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});

const CONTENT = {
  signup: {
    subject: "Online Store 1 Email Verification",
    heading: "Verify Your Email Address",
    intro: "Thank you for creating an account with <strong>Online Store 1</strong>!",
  },
  "forgot-password": {
    subject: "Online Store 1 Password Reset",
    heading: "Reset Your Password",
    intro: "We received a request to reset the password of your <strong>Online Store 1</strong> account.",
  },
};

export const verifyEmail = async (to, otp, purpose = "signup") => {
  const c = CONTENT[purpose] || CONTENT.signup;
  try {
    const info = await brevo.transactionalEmails.sendTransacEmail({
      // EMAIL_FROM must be a sender you verified in Brevo
      sender: { name: "Online Store 1", email: process.env.EMAIL_FROM },
      to: [{ email: to }],
      subject: c.subject,
      htmlContent: `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #333;">
    <h2 style="color: #222;">${c.heading}</h2>
    <p>Hello,</p>
    <p>${c.intro}</p>
    <p>Your verification code is:</p>
    <h1 style="letter-spacing:5px;">${otp}</h1>
    <p>This code will expire in <strong>5 minutes</strong>.</p>
    <p>If you didn't request this, you can safely ignore this email.</p>
    <hr style="border: 0; border-top: 1px solid #eee; margin: 30px 0;">
    <p style="font-size: 13px; color: #777;">
      Best regards,<br>
      <strong>Online Store 1 Team</strong>
    </p>
  </div>
`,
    });
    return info;
  } catch (err) {
    console.error("Email send failed:", err.message);
    throw new Error("Failed to send email");
  }
};
