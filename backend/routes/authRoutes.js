import express from "express";
import rateLimit from "express-rate-limit";
import authMiddleware from "../middlewares/authMiddleware.js";
import upload from "../middlewares/multerMiddleware.js";
import {
  get_singIn_details,
  send_signIn_otp,
  resend_signIn_otp,
  save_signIn_details,
  get_logIn_details_verify,
  google_login,
  send_otp_for_forgotPassword_and_verify,
  resend_otp_for_forgotPassword_and_verify,
  update_password_for_forgotten_password_users,
  refresh_access_token,
  get_user_details,
  create_password_for_googleid_users,
  link_googleid_for_password_users,
  update_password_for_known_password_users,
  update_user_details,
  update_profile_picture,
  logOut_user,
} from "../controllers/auth/index.js";

const router = express.Router();

const tooMany = { success: false, message: "Too many attempts, try again later." };

// strict: only for routes that send emails or accept passwords/OTPs.
// (/me and /refresh-token are called all the time, so they are NOT limited this tightly)
const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: tooMany,
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: tooMany,
});

// Sign up (email + password + OTP)
router.post("/signin", authLimiter, get_singIn_details);
router.post("/signin/send-otp", otpLimiter, send_signIn_otp);
router.post("/signin/resend-otp", otpLimiter, resend_signIn_otp);
router.post("/signin/save", authLimiter, save_signIn_details);

// Login (password or Google)
router.post("/login", authLimiter, get_logIn_details_verify);
router.post("/google", authLimiter, google_login);

// Forgot password
router.post("/forgot-password/send-otp", otpLimiter, send_otp_for_forgotPassword_and_verify);
router.post("/forgot-password/resend-otp", otpLimiter, resend_otp_for_forgotPassword_and_verify);
router.post("/forgot-password/reset", authLimiter, update_password_for_forgotten_password_users);

// Tokens and current user
router.post("/refresh-token", refresh_access_token);
router.get("/me", authMiddleware, get_user_details);

// Password + Google on the same account
router.patch("/create-password", authLimiter, authMiddleware, create_password_for_googleid_users);
router.patch("/link-google", authLimiter, authMiddleware, link_googleid_for_password_users);

// Update account (logged in)
router.patch("/update-password", authLimiter, authMiddleware, update_password_for_known_password_users);
router.patch("/update-details", authMiddleware, update_user_details);

// Profile picture (multipart/form-data, field name: "avatar")
const avatarUpload = (req, res, next) =>
  upload.single("avatar")(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === "LIMIT_FILE_SIZE"
        ? "Image must be 10 MB or smaller."
        : err.message || "Could not read the image.";
    return res.status(400).json({ success: false, message });
  });
router.patch("/profile-picture", authLimiter, authMiddleware, avatarUpload, update_profile_picture);

// Logout: no authMiddleware on purpose, so it still works after the 15 minute access token expired
router.post("/logout", logOut_user);

export default router;
