import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true, required: true },
    description: String,
    price: { type: Number, required: true, min:0 },
    stock: { type: Number, default: 0 },
    images: [{ url: String, publicId: String }],
    category: { type: String, default:""},
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export default mongoose.model("Product", productSchema);
