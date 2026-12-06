import jwt from "jsonwebtoken";
import "dotenv/config";

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role }, 
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: "15m" },
  );
};

export default generateAccessToken;
