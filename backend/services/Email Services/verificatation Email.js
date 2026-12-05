import { BrevoClient } from "@getbrevo/brevo";
import dotenv from "dotenv";
dotenv.config();

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});



export const verifyEmail = async (to, otp) => {
  try {
    const info = await brevo.transactionalEmails.sendTransacEmail({
      sender: { name: "Online Store 1", email: "papercraft-nyn@outlook.com" },
      to: [{ email: to }],
      subject: "Online Store 1 Email Verification",
      htmlContent: `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #333;">
    <h2 style="color: #222;">Verify Your Email Address</h2>
    <p>Hello,</p>
    <p>
      Thank you for creating an account with
      <strong>Online Store 1</strong>!
    </p>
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