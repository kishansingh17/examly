import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth";
import { handleApiError } from "@/lib/api-error";
import { subjectQuerySchema } from "@/lib/validations";
import { escapeRegex } from "@/lib/utils";
import { SubjectModel } from "@/models/Subject";
import { QuestionModel } from "@/models/Question";
import { BookmarkModel } from "@/models/Bookmark";
import { TestAttemptModel } from "@/models/TestAttempt";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
    const query = subjectQuerySchema.parse(rawParams);

    await connectDB();

    const subject = await SubjectModel.findOne({ slug: slug.toLowerCase() }).lean();
    if (!subject) {
      return NextResponse.json({ error: "Subject not found" }, { status: 404 });
    }

    const questionFilter: Record<string, unknown> = { subjectSlug: subject.slug };
    if (query.topic && query.topic !== "all") {
      questionFilter.topicSlug = query.topic;
    }
    if (query.difficulty !== "all") {
      questionFilter.difficulty = query.difficulty;
    }
    if (query.search) {
      const pattern = new RegExp(escapeRegex(query.search), "i");
      questionFilter.$or = [{ prompt: pattern }, { examTag: pattern }];
    }

    const skip = (query.page - 1) * query.limit;

    const [questions, filteredTotal, topicCounts] = await Promise.all([
      QuestionModel.find(questionFilter)
        .sort({ topicSlug: 1, difficulty: 1, createdAt: 1 })
        .skip(skip)
        .limit(query.limit)
        .lean(),
      QuestionModel.countDocuments(questionFilter),
      QuestionModel.aggregate<{ _id: string; count: number }>([
        { $match: { subjectSlug: subject.slug } },
        { $group: { _id: "$topicSlug", count: { $sum: 1 } } },
      ]),
    ]);

    const userId = await getAuthenticatedUserId();
    const bookmarkedIds = new Set<string>();
    const topicAccuracyMap = new Map<string, { attempted: number; correct: number }>();

    if (userId) {
      const userObjId = new Types.ObjectId(userId);
      const [bookmarks, attempts] = await Promise.all([
        BookmarkModel.find({
          userId: userObjId,
          subjectSlug: subject.slug,
        })
          .select("questionId")
          .lean(),
        TestAttemptModel.find({
          userId: userObjId,
          subjectSlug: subject.slug,
          status: "completed",
        })
          .select("items")
          .lean(),
      ]);

      for (const b of bookmarks) bookmarkedIds.add(b.questionId.toString());

      // Load question metadata once to attribute attempt items to topics.
      const allSubjectQuestions = await QuestionModel.find({ subjectSlug: subject.slug })
        .select("_id topicSlug correctIndex")
        .lean();
      const qMeta = new Map(
        allSubjectQuestions.map((q) => [
          q._id.toString(),
          { topicSlug: q.topicSlug, correctIndex: q.correctIndex },
        ])
      );

      for (const attempt of attempts) {
        for (const item of attempt.items) {
          if (item.selectedIndex === null) continue;
          const meta = qMeta.get(item.questionId.toString());
          if (!meta) continue;
          const current = topicAccuracyMap.get(meta.topicSlug) ?? {
            attempted: 0,
            correct: 0,
          };
          current.attempted += 1;
          if (item.selectedIndex === meta.correctIndex) current.correct += 1;
          topicAccuracyMap.set(meta.topicSlug, current);
        }
      }
    }

    const topicCountMap = new Map(topicCounts.map((t) => [t._id, t.count]));
    const topicNameMap = new Map(subject.topics.map((t) => [t.slug, t.name]));

    return NextResponse.json({
      subject: {
        id: subject._id.toString(),
        slug: subject.slug,
        code: subject.code,
        name: subject.name,
        shortDescription: subject.shortDescription,
        semester: subject.semester,
        order: subject.order,
        questionCount: Array.from(topicCountMap.values()).reduce((a, b) => a + b, 0),
        topics: subject.topics.map((t) => {
          const stats = topicAccuracyMap.get(t.slug);
          return {
            slug: t.slug,
            name: t.name,
            description: t.description,
            questionCount: topicCountMap.get(t.slug) ?? 0,
            attempted: stats?.attempted ?? 0,
            accuracy:
              stats && stats.attempted > 0
                ? Math.round((stats.correct / stats.attempted) * 100)
                : null,
          };
        }),
      },
      questions: questions.map((q) => ({
        id: q._id.toString(),
        subjectSlug: q.subjectSlug,
        topicSlug: q.topicSlug,
        topicName: topicNameMap.get(q.topicSlug) ?? q.topicSlug,
        prompt: q.prompt,
        codeSnippet: q.codeSnippet,
        options: q.options,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
        difficulty: q.difficulty,
        examTag: q.examTag,
        bookmarked: bookmarkedIds.has(q._id.toString()),
      })),
      pagination: {
        page: query.page,
        limit: query.limit,
        total: filteredTotal,
        totalPages: Math.max(1, Math.ceil(filteredTotal / query.limit)),
      },
      authenticated: Boolean(userId),
    });
  } catch (error) {
    return handleApiError(error, "Failed to load subject details");
  }
}
