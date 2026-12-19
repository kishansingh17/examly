import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth";
import { handleApiError, unauthorizedResponse } from "@/lib/api-error";
import { objectIdSchema, updateAttemptItemSchema } from "@/lib/validations";
import { TestAttemptModel } from "@/models/TestAttempt";
import { QuestionModel } from "@/models/Question";
import { SubjectModel } from "@/models/Subject";
import { BookmarkModel } from "@/models/Bookmark";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const { attemptId } = await context.params;
    objectIdSchema.parse(attemptId);

    await connectDB();

    const attempt = await TestAttemptModel.findOne({
      _id: new Types.ObjectId(attemptId),
      userId: new Types.ObjectId(userId),
    }).lean();

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    const questionIds = attempt.items.map((item) => item.questionId);
    const [questions, subject, bookmarks] = await Promise.all([
      QuestionModel.find({ _id: { $in: questionIds } }).lean(),
      SubjectModel.findOne({ slug: attempt.subjectSlug }).select("topics").lean(),
      BookmarkModel.find({
        userId: new Types.ObjectId(userId),
        questionId: { $in: questionIds },
      })
        .select("questionId")
        .lean(),
    ]);

    const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));
    const topicNameMap = new Map(subject?.topics.map((t) => [t.slug, t.name]) ?? []);
    const bookmarkedSet = new Set(bookmarks.map((b) => b.questionId.toString()));

    const items = attempt.items
      .map((item) => {
        const q = questionMap.get(item.questionId.toString());
        if (!q) return null;

        // Only expose answers after submit, or once explicitly checked in study mode.
        const revealAnswer =
          attempt.status === "completed" || (attempt.mode === "study" && item.checked);

        return {
          questionId: item.questionId.toString(),
          selectedIndex: item.selectedIndex,
          checked: item.checked,
          flagged: item.flagged,
          timeSpentSeconds: item.timeSpentSeconds,
          question: {
            id: q._id.toString(),
            subjectSlug: q.subjectSlug,
            topicSlug: q.topicSlug,
            topicName: topicNameMap.get(q.topicSlug) ?? q.topicSlug,
            prompt: q.prompt,
            codeSnippet: q.codeSnippet,
            options: q.options,
            difficulty: q.difficulty,
            examTag: q.examTag,
            bookmarked: bookmarkedSet.has(q._id.toString()),
            ...(revealAnswer
              ? { correctIndex: q.correctIndex, explanation: q.explanation }
              : {}),
          },
        };
      })
      .filter(Boolean);

    return NextResponse.json({
      attempt: {
        id: attempt._id.toString(),
        subjectSlug: attempt.subjectSlug,
        subjectName: attempt.subjectName,
        topicSlugs: attempt.topicSlugs,
        mode: attempt.mode,
        difficulty: attempt.difficulty,
        status: attempt.status,
        timeLimitSeconds: attempt.timeLimitSeconds,
        startedAt: attempt.startedAt.toISOString(),
        submittedAt: attempt.submittedAt ? attempt.submittedAt.toISOString() : null,
        durationSeconds: attempt.durationSeconds,
        totalQuestions: attempt.totalQuestions,
        score: attempt.score,
        correctCount: attempt.correctCount,
        incorrectCount: attempt.incorrectCount,
        skippedCount: attempt.skippedCount,
        items,
      },
    });
  } catch (error) {
    return handleApiError(error, "Failed to load attempt");
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const { attemptId } = await context.params;
    objectIdSchema.parse(attemptId);

    const body = await request.json();
    const input = updateAttemptItemSchema.parse(body);

    await connectDB();

    const attempt = await TestAttemptModel.findOne({
      _id: new Types.ObjectId(attemptId),
      userId: new Types.ObjectId(userId),
    });

    if (!attempt) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    if (attempt.status !== "in_progress") {
      return NextResponse.json(
        { error: "This attempt has already been submitted." },
        { status: 409 }
      );
    }

    const item = attempt.items.find(
      (i) => i.questionId.toString() === input.questionId
    );
    if (!item) {
      return NextResponse.json(
        { error: "Question not part of this attempt." },
        { status: 404 }
      );
    }

    if (input.selectedIndex !== undefined) {
      item.selectedIndex = input.selectedIndex;
    }
    if (input.flagged !== undefined) {
      item.flagged = input.flagged;
    }
    if (input.timeSpentSeconds !== undefined) {
      item.timeSpentSeconds = input.timeSpentSeconds;
    }

    let revealed: { correctIndex: number; explanation: string } | null = null;
    if (input.checkAnswer && attempt.mode === "study") {
      item.checked = true;
      const question = await QuestionModel.findById(input.questionId)
        .select("correctIndex explanation")
        .lean();
      if (question) {
        revealed = {
          correctIndex: question.correctIndex,
          explanation: question.explanation,
        };
      }
    }

    await attempt.save();

    return NextResponse.json({
      ok: true,
      item: {
        questionId: item.questionId.toString(),
        selectedIndex: item.selectedIndex,
        checked: item.checked,
        flagged: item.flagged,
        timeSpentSeconds: item.timeSpentSeconds,
      },
      ...(revealed ? { revealed } : {}),
    });
  } catch (error) {
    return handleApiError(error, "Failed to update answer");
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ attemptId: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const { attemptId } = await context.params;
    objectIdSchema.parse(attemptId);

    await connectDB();

    const deleted = await TestAttemptModel.findOneAndDelete({
      _id: new Types.ObjectId(attemptId),
      userId: new Types.ObjectId(userId),
    });

    if (!deleted) {
      return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to delete attempt");
  }
}
