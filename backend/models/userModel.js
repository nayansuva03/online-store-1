import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: false },
    profilePicPublicId: { type: String, default: "" },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: false, select: false }, //googleid users don't have password
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    }, //sparrse only add this property to document when user actully login with googleId, this preventing createing multiple null googleId when user don't login with and giving error because of unique:true.
    role: { type: String, enum: ["user", "admin"], default: "user" },
    authProviders: {
      type: [String],
      enum: ["local", "google"],
      default: ["local"],
    },
    isVerified: { type: Boolean, default: false },
    phoneNo: { type: String, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
