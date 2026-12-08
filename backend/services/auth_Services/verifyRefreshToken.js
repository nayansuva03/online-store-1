import jwt from "jsonwebtoken";
import "dotenv/config";

// throws if the token is invalid or expired
const verifyRefreshToken = (token) => {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
};

export default verifyRefreshToken;
