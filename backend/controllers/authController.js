import { User } from "../models/userModel.js";
import { OTP } from "../models/otpModel.js";
import bcrypt from "bcryptjs";
import { verifyEmail } from "../services/Email Services/verificatation Email.js";
import { generateOTP } from "../services/otp Services/generateOTP.js";
import jwt from "jsonwebtoken";
import { session } from "../models/sessionModel.js";

//get signIn details from frontend and save it to Database. 
export const get_singIn_details = async (req, res) => {};
export const send_signIn_otp = async (req, res) => {};
export const resend_signIn_otp = async (req, res) => {};
export const save_signIn_details = async (req, res) => {};

//get logIn details from frontend and verify it.
export const get_logIn_details_verify = async (req, res) => {};
export const send_otp_for_forgotPassword_and_verify = async (req, res) => {};
export const resend_otp_for_forgotPassword_and_verify = async (req, res) => {};
export const update_password_for_forgotten_password_users = async (
  req,
  res,
) => {};

//Getting the refresh token from the HTTP-only cookie and verify it.
export const refresh_access_token = async (req, res) => {};

//once user signIn or logIn share details with frontend and make him logIn
export const get_user_details = async (req, res) => {};

//update user details when he is loged in and request to change details from frontend
export const create_password_for_googleid_users = async (req, res) => {};
export const update_password_for_known_password_users = async (req, res) => {};
export const update_user_details = async (req, res) => {};

//log the user out and delete all access and refresh tokens.
export const logOut_user = async (req, res) => {};

