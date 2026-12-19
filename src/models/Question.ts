import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { Difficulty } from "@/types/examly";

export interface IQuestion extends Document {
  subjectId: Types.ObjectId;
  subjectSlug: string;
  topicSlug: string;
  prompt: string;
  codeSnippet?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  difficulty: Difficulty;
  examTag?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    subjectId: { type: Schema.Types.ObjectId, ref: "Subject", required: true, index: true },
    subjectSlug: { type: String, required: true, index: true, lowercase: true, trim: true },
    topicSlug: { type: String, required: true, index: true, lowercase: true, trim: true },
    prompt: { type: String, required: true, trim: true },
    codeSnippet: { type: String },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => arr.length === 4,
        message: "Each question must provide exactly 4 options.",
      },
    },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, required: true, trim: true },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], required: true, index: true },
    examTag: { type: String, trim: true },
  },
  { timestamps: true }
);

QuestionSchema.index({ subjectSlug: 1, topicSlug: 1, difficulty: 1 });

export const QuestionModel: Model<IQuestion> =
  mongoose.models.Question || mongoose.model<IQuestion>("Question", QuestionSchema);
