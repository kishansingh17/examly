import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface ITopic {
  slug: string;
  name: string;
  description: string;
}

export interface ISubject extends Document {
  slug: string;
  code: string;
  name: string;
  shortDescription: string;
  semester: number;
  order: number;
  topics: ITopic[];
  createdAt: Date;
  updatedAt: Date;
}

const TopicSchema = new Schema<ITopic>(
  {
    slug: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const SubjectSchema = new Schema<ISubject>(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    code: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true },
    shortDescription: { type: String, required: true, trim: true },
    semester: { type: Number, required: true, min: 1, max: 8 },
    order: { type: Number, required: true, default: 0 },
    topics: { type: [TopicSchema], default: [] },
  },
  { timestamps: true }
);

export const SubjectModel: Model<ISubject> =
  mongoose.models.Subject || mongoose.model<ISubject>("Subject", SubjectSchema);
