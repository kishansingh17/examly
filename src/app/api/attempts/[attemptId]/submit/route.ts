import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth";
import { handleApiError, unauthorizedResponse } from "@/lib/api-error";
import { objectIdSchema, submitAttemptSchema } from "@/lib/validations";
import { TestAttemptModel } from "@/models/TestAttempt";
import { QuestionModel } from "@/models/Question";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const { attemptId } = await context.params;
    objectIdSchema.parse(attemptId);

    const rawBody = await request.json().catch(() => ({}));
    const input = submitAttemptSchema.parse(rawBody);

    await connectDB();

    const attempt = await TestAttemptModel.findOne({
      _id: new Types.ObjectId(attemptId),
      userId: new Types.ObjectId(userId),
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    if (attempt.status === "completed") {
      return NextResponse.json({
        ok: true,
        alreadySubmitted: true,
        score: attempt.score,
        correctCount: attempt.correctCount,
        incorrectCount: attempt.incorrectCount,
        skippedCount: attempt.skippedCount,
      });
    }

    const questionIds = attempt.items.map((i) => i.questionId);
    const questions = await QuestionModel.find({ _id: { $in: questionIds } })
      .select("_id correctIndex")
      .lean();
    const answerKey = new Map(questions.map((q) => [q._id.toString(), q.correctIndex]));

    let correctCount = 0;
    let incorrectCount = 0;
    let skippedCount = 0;

    for (const item of attempt.items) {
      item.checked = true;
      if (item.selectedIndex === null) {
        skippedCount += 1;
      } else if (item.selectedIndex === answerKey.get(item.questionId.toString())) {
        correctCount += 1;
      } else {
        incorrectCount += 1;
      }
    }

    const total = attempt.items.length;
    const score = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const elapsed = Math.max(
      1,
      Math.floor((Date.now() - attempt.startedAt.getTime()) / 1000)
    );

    attempt.status = "completed";
    attempt.submittedAt = new Date();
    attempt.durationSeconds =
      input.durationSeconds !== undefined ? Math.min(input.durationSeconds, elapsed + 30) : elapsed;
    attempt.score = score;
    attempt.correctCount = correctCount;
    attempt.incorrectCount = incorrectCount;
    attempt.skippedCount = skippedCount;

    await attempt.save();

    return NextResponse.json({
      ok: true,
      score,
      correctCount,
      incorrectCount,
      skippedCount,
      durationSeconds: attempt.durationSeconds,
    });
  } catch (error) {
    return handleApiError(error, "Failed to submit attempt");
  }
}
