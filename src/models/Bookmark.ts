import mongoose, { Schema, type Document, type Model, type Types } from "mongoose";

export interface IBookmark extends Document {
  userId: Types.ObjectId;
  questionId: Types.ObjectId;
  subjectSlug: string;
  topicSlug: string;
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookmarkSchema = new Schema<IBookmark>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    questionId: { type: Schema.Types.ObjectId, ref: "Question", required: true },
    subjectSlug: { type: String, required: true, lowercase: true, trim: true },
    topicSlug: { type: String, required: true, lowercase: true, trim: true },
    note: { type: String, default: "", maxlength: 1000 },
  },
  { timestamps: true }
);

BookmarkSchema.index({ userId: 1, questionId: 1 }, { unique: true });

export const BookmarkModel: Model<IBookmark> =
  mongoose.models.Bookmark || mongoose.model<IBookmark>("Bookmark", BookmarkSchema);
