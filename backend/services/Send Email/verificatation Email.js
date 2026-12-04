import { BrevoClient } from "@getbrevo/brevo";
import dotenv from "dotenv";
dotenv.config();

const brevo = new BrevoClient({
  apiKey: process.env.BREVO_API_KEY,
});



const verifyEmail = async (to, verificationLink) => {
  try {
    const info = await brevo.transactionalEmails.sendTransacEmail({
      sender: { name: "Online Store 1", email: "papercraft-nyn@outlook.com" },
      to: [{ email: to }],
      subject: "Online Store 1 regestration email",
      htmlContent: `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; color: #333;">

    <h2 style="color: #222;">Verify Your Email Address</h2>

    <p>Hello,</p>

    <p>
      Thank you for creating an account with
      <strong>Online Store 1</strong>!
    </p>

    <p>
      To complete your registration and activate your account,
      please verify your email address by clicking the button below.
    </p>

    <div style="text-align: center; margin: 30px 0;">
      <a href="${verificationLink}"
         style="background-color: #2563eb;
                color: white;
                padding: 14px 28px;
                text-decoration: none;
                border-radius: 6px;
                display: inline-block;
                font-weight: bold;">
        Verify Email Address
      </a>
    </div>

    <p>
      For security reasons, this verification link is valid
      for a limited time and can only be used once.
    </p>

    <p>
      If you did not create an account with us,
      you can safely ignore this email.
    </p>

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

export default verifyEmail;
