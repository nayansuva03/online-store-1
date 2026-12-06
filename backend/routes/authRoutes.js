import express from "express";
import {
  get_singIn_details,
  send_signIn_otp,
  resend_signIn_otp,
  save_signIn_details,
  get_logIn_details_verify,
  send_otp_for_forgotPassword_and_verify,
  resend_otp_for_forgotPassword_and_verify,
  update_password_for_forgotten_password_users,
  refresh_access_token,
  get_user_details,
  link_googleid_for_password_users,
  create_password_for_googleid_users,
  update_password_for_known_password_users,
  update_user_details,
  logOut_user,
} from "../controllers/authController.js";

const router = express.Router();

// Sign-up / Sign-in OTP flow
router.post("/signin", get_singIn_details);
router.post("/signin/send-otp", send_signIn_otp);
router.post("/signin/resend-otp", resend_signIn_otp);
router.post("/signin/save", save_signIn_details);

// Login & Forgot Password flow
router.post("/login", get_logIn_details_verify);
router.post(
  "/forgot-password/send-otp",
  send_otp_for_forgotPassword_and_verify,
);
router.post(
  "/forgot-password/resend-otp",
  resend_otp_for_forgotPassword_and_verify,
);
router.post(
  "/forgot-password/reset",
  update_password_for_forgotten_password_users,
); // or PATCH / PUT

// Token refresh & current user
router.post("/refresh-token", refresh_access_token);
router.get("/me", /* verifyAccessToken, */ get_user_details);


router.patch("/create_password_for_googleid_users", create_password_for_googleid_users);

router.patch("/link_googleid_for_password_users", link_googleid_for_password_users);

router.patch(
  "/update-password",
  /* verifyAccessToken, */ update_password_for_known_password_users,
);
router.patch("/update-details", /* verifyAccessToken, */ update_user_details);

// Logout
router.post("/logout", /* verifyAccessToken, */ logOut_user);

export default router;
