import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";
import type { AttemptStatus, Difficulty, TestMode } from "@/types/examly";

export interface IAttemptItem {
  questionId: Types.ObjectId;
  selectedIndex: number | null;
  checked: boolean;
  flagged: boolean;
  timeSpentSeconds: number;
}

export interface ITestAttempt extends Document {
  userId: Types.ObjectId;
  subjectSlug: string;
  subjectName: string;
  topicSlugs: string[];
  mode: TestMode;
  difficulty: "all" | Difficulty;
  status: AttemptStatus;
  timeLimitSeconds: number | null;
  startedAt: Date;
  submittedAt: Date | null;
  durationSeconds: number | null;
  totalQuestions: number;
  items: IAttemptItem[];
  score: number | null;
  correctCount: number | null;
  incorrectCount: number | null;
  skippedCount: number | null;
  createdAt: Date;
  updatedAt: Date;
}

const AttemptItemSchema = new Schema<IAttemptItem>(
  {
    questionId: { type: Schema.Types.ObjectId, ref: "Question", required: true },
    selectedIndex: { type: Number, min: 0, max: 3, default: null },
    checked: { type: Boolean, default: false },
    flagged: { type: Boolean, default: false },
    timeSpentSeconds: { type: Number, default: 0, min: 0 },
  },
  { _id: false }
);

const TestAttemptSchema = new Schema<ITestAttempt>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    subjectName: { type: String, required: true },
    topicSlugs: { type: [String], default: [] },
    mode: { type: String, enum: ["study", "exam"], required: true },
    difficulty: { type: String, enum: ["all", "easy", "medium", "hard"], default: "all" },
    status: { type: String, enum: ["in_progress", "completed"], default: "in_progress", index: true },
    timeLimitSeconds: { type: Number, default: null },
    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date, default: null },
    durationSeconds: { type: Number, default: null },
    totalQuestions: { type: Number, required: true, min: 1 },
    items: { type: [AttemptItemSchema], default: [] },
    score: { type: Number, default: null },
    correctCount: { type: Number, default: null },
    incorrectCount: { type: Number, default: null },
    skippedCount: { type: Number, default: null },
  },
  { timestamps: true }
);

TestAttemptSchema.index({ userId: 1, createdAt: -1 });

export const TestAttemptModel: Model<ITestAttempt> =
  mongoose.models.TestAttempt || mongoose.model<ITestAttempt>("TestAttempt", TestAttemptSchema);
