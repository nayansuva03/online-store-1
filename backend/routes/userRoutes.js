import express from "express";
import {
  getLogInDetails,
  sendLogInOTP,
  resendLogInOTP,
  verifyLogInOTP,
  logIn,
  logOut
} from "../controllers/userController.js";

const router = express.Router()

router.post("/get_login_details", getLogInDetails);
router.post("/send_login_otp", sendLogInOTP);
router.post("/resend_login_otp", resendLogInOTP);
router.post("/verify_login_otp", verifyLogInOTP);
router.post("/login", logIn);
router.post("/logout", logOut);

export default router;