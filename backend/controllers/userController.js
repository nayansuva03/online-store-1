import { User } from "../models/userModel.js";
import bcypt from "bcryptjs";
import verifyEmail from "../services/Send Email/verificatation Email.js";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, conformPassword } = req.body;
    if (!firstName || !lastName || !email || !password || !conformPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }
    if (password !== conformPassword) {
      return res.status(400).json({
        success: false,
        message: "conform Password is not same as password",
      });
    }
    const user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        success: false,
        message: "User already exists",
      });
    }

    const hasedPassword = await bcypt.hash(password, 10);

    const newUser = await User.create({
      firstName,
      lastName,
      email,
      password: hasedPassword,
    });

    const token = jwt.sign(
      { id: newUser._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "10m" },
    );

    newUser.token = token;

    const verificationLink = `http://localhost:5173/verify/${token}`;

    verifyEmail( email, verificationLink );

    await newUser.save();
    return res.status(201).json({
      success: true,
      message: "New User created",
      user: newUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "something went wrong while creating new user.",
      error: error.message,
    });
  }
}

export const verify = async (req, res) => {
try {
  const authHeader = req.headers.authorization
  if(!authHeader || !authHeader.startsWith("Bearer ")){
res.status(400).json({
  success: false,
  message: "Authorization token is missing or invalid"
})
  }
  const token = authHeader.split(" ")[1]
  let decoded
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)
  } catch (error) {
    if(error.name === "TokenExpiredError"){
      return res.status(400).json({
        success: false,
        message: "Token Expired",
      })
    }
    return res.status(400).json({
      success: false,
      message: "Failed to verify token."
    })
  }

  const user = await User.findById(decoded.id)
  if(!user){
    return res.status(400).json({
      success: false,
      message: "User not found"
    })
  }
  user.token = null;
  user.isVerified = true;
  await user.save()
  return res.status(200).json({
    success: true,
    message: "User Verifyed successfully"
  })
} catch (error) {
  return res.status(500).json({
    success: false,
    message: "something went wrong while verifying user.",
    error: error.message,
  });
}
}
