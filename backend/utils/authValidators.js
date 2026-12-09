import { EMAIL_REGEX } from "./authConstants.js";

export const isString = (v) => typeof v === "string";
export const getBody = (req) =>
  req.body && typeof req.body === "object" ? req.body : {};

export const cleanEmail = (v) => {
  if (!isString(v)) return null;
  const email = v.trim().toLowerCase();
  return email.length <= 254 && EMAIL_REGEX.test(email) ? email : null;
};

export const isValidPassword = (p) =>
  isString(p) && p.length >= 8 && p.length <= 72;
