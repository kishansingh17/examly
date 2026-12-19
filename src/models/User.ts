import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { TestMode } from "@/types/examly";

export interface IUser extends Document {
  name: string;
  email: string;
  image?: string;
  googleId?: string;
  preferences: {
    defaultMode: TestMode;
    defaultQuestionCount: 5 | 10 | 20;
    dailyGoal: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    image: { type: String },
    googleId: { type: String, index: true },
    preferences: {
      defaultMode: { type: String, enum: ["study", "exam"], default: "study" },
      defaultQuestionCount: { type: Number, enum: [5, 10, 20], default: 10 },
      dailyGoal: { type: Number, default: 20, min: 5, max: 200 },
    },
  },
  { timestamps: true }
);

export const UserModel: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
