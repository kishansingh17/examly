import mongoose from "mongoose";
import { SEED_QUESTIONS, SEED_SUBJECTS } from "../src/lib/seed-data";
import { SubjectModel } from "../src/models/Subject";
import { QuestionModel } from "../src/models/Question";

/**
 * Idempotent seed script for CSE subjects and questions.
 * Usage: MONGODB_URI="mongodb://..." npm run seed
 */
async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Missing MONGODB_URI environment variable.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(uri);

  const subjectMap = new Map<string, mongoose.Types.ObjectId>();

  for (const subjectData of SEED_SUBJECTS) {
    const doc = await SubjectModel.findOneAndUpdate(
      { slug: subjectData.slug },
      { $set: subjectData },
      { upsert: true, new: true }
    );
    subjectMap.set(subjectData.slug, doc._id as mongoose.Types.ObjectId);
  }

  console.log(`Synced ${subjectMap.size} subjects.`);

  let inserted = 0;
  let updated = 0;

  for (const q of SEED_QUESTIONS) {
    const subjectId = subjectMap.get(q.subjectSlug);
    if (!subjectId) {
      throw new Error(`Subject not found for question: ${q.subjectSlug}`);
    }

    const result = await QuestionModel.updateOne(
      { subjectSlug: q.subjectSlug, prompt: q.prompt },
      {
        $set: {
          subjectId,
          subjectSlug: q.subjectSlug,
          topicSlug: q.topicSlug,
          prompt: q.prompt,
          codeSnippet: q.codeSnippet,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          difficulty: q.difficulty,
          examTag: q.examTag,
        },
      },
      { upsert: true }
    );

    if (result.upsertedCount > 0) inserted++;
    else if (result.modifiedCount > 0) updated++;
  }

  console.log(
    `Questions complete: ${SEED_QUESTIONS.length} total (${inserted} inserted, ${updated} updated).`
  );

  await mongoose.disconnect();
}

seed().catch(async (error) => {
  console.error("Seed failed:", error);
  await mongoose.disconnect();
  process.exit(1);
});
