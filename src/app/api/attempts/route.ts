import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth";
import { handleApiError, unauthorizedResponse } from "@/lib/api-error";
import { attemptsQuerySchema, createAttemptSchema } from "@/lib/validations";
import { SubjectModel } from "@/models/Subject";
import { QuestionModel } from "@/models/Question";
import { TestAttemptModel } from "@/models/TestAttempt";

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const raw = Object.fromEntries(request.nextUrl.searchParams.entries());
    const query = attemptsQuerySchema.parse(raw);

    await connectDB();

    const filter: Record<string, unknown> = {
      userId: new Types.ObjectId(userId),
    };
    if (query.subject && query.subject !== "all") {
      filter.subjectSlug = query.subject;
    }
    if (query.mode !== "all") {
      filter.mode = query.mode;
    }
    if (query.status !== "all") {
      filter.status = query.status;
    }

    const sortSpec: Record<string, 1 | -1> =
      query.sort === "score"
        ? { score: -1, createdAt: -1 }
        : { createdAt: -1 };

    const attempts = await TestAttemptModel.find(filter).sort(sortSpec).limit(100).lean();

    return NextResponse.json({
      attempts: attempts.map((a) => ({
        id: a._id.toString(),
        subjectSlug: a.subjectSlug,
        subjectName: a.subjectName,
        mode: a.mode,
        difficulty: a.difficulty,
        status: a.status,
        totalQuestions: a.totalQuestions,
        score: a.score,
        correctCount: a.correctCount,
        incorrectCount: a.incorrectCount,
        skippedCount: a.skippedCount,
        durationSeconds: a.durationSeconds,
        startedAt: a.startedAt.toISOString(),
        submittedAt: a.submittedAt ? a.submittedAt.toISOString() : null,
      })),
    });
  } catch (error) {
    return handleApiError(error, "Failed to load attempts");
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const body = await request.json();
    const input = createAttemptSchema.parse(body);

    await connectDB();

    const subject = await SubjectModel.findOne({ slug: input.subjectSlug }).lean();
    if (!subject) {
      return NextResponse.json({ error: "Selected subject does not exist." }, { status: 404 });
    }

    const match: Record<string, unknown> = { subjectSlug: subject.slug };
    if (input.topicSlugs.length > 0) {
      match.topicSlug = { $in: input.topicSlugs };
    }
    if (input.difficulty !== "all") {
      match.difficulty = input.difficulty;
    }

    const sampled = await QuestionModel.aggregate<{ _id: Types.ObjectId }>([
      { $match: match },
      { $sample: { size: input.questionCount } },
      { $project: { _id: 1 } },
    ]);

    if (sampled.length === 0) {
      return NextResponse.json(
        {
          error:
            "No questions matched your selected topic and difficulty filters. Broaden the filters and try again.",
        },
        { status: 400 }
      );
    }

    // Allocate 90 seconds per question in timed exam mode.
    const timeLimitSeconds = input.mode === "exam" ? sampled.length * 90 : null;

    const attempt = await TestAttemptModel.create({
      userId: new Types.ObjectId(userId),
      subjectSlug: subject.slug,
      subjectName: subject.name,
      topicSlugs: input.topicSlugs,
      mode: input.mode,
      difficulty: input.difficulty,
      status: "in_progress",
      timeLimitSeconds,
      startedAt: new Date(),
      totalQuestions: sampled.length,
      items: sampled.map((q) => ({
        questionId: q._id,
        selectedIndex: null,
        checked: false,
        flagged: false,
        timeSpentSeconds: 0,
      })),
    });

    return NextResponse.json(
      {
        id: attempt._id.toString(),
        totalQuestions: attempt.totalQuestions,
        mode: attempt.mode,
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Failed to create practice session");
  }
}
