import bcrypt from "bcryptjs";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_REGEX = /^[6-9]\d{9}$/;
export const OTP_REGEX = /^\d{6}$/;
export const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 10);
