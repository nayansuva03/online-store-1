import jwt from "jsonwebtoken";
import crypto from "crypto";
import "dotenv/config";

// jwtid makes every refresh token unique, even if two are created in the same second
const generateRefreshToken = (user) => {
  return jwt.sign({ id: user._id.toString() }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: "30d",
    jwtid: crypto.randomUUID(),
  });
};

export default generateRefreshToken;
