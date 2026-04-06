import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    passwordHash: {
      type: String,
      default: null,
    },
    authProvider: {
      type: String,
      enum: ["EMAIL", "GOOGLE"],
      required: true,
    },
    role: {
      type: String,
      enum: ["ADMIN", "CUSTOMER", "COLLECTOR", "LAB", "MANUFACTURER"],
      required: true,
    },
    verificationStatus: {
      type: String,
      enum: ["PENDING", "VERIFIED"],
      default: "PENDING",
    },
    name: {
      type: String,
      trim: true,
    },
    image: {
      type: String,
    },
  },
  { timestamps: true },
);

export default mongoose.models.User || mongoose.model("User", UserSchema);
