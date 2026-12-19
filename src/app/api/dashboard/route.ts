import { NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth";
import { handleApiError, unauthorizedResponse } from "@/lib/api-error";
import { SubjectModel } from "@/models/Subject";
import { QuestionModel } from "@/models/Question";
import { TestAttemptModel } from "@/models/TestAttempt";
import { BookmarkModel } from "@/models/Bookmark";
import { UserModel } from "@/models/User";

export async function GET() {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    await connectDB();
    const userObjId = new Types.ObjectId(userId);

    const [user, subjects, questionCounts, attempts, bookmarkCount] = await Promise.all([
      UserModel.findById(userObjId).select("preferences").lean(),
      SubjectModel.find().sort({ order: 1 }).lean(),
      QuestionModel.aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$subjectSlug", count: { $sum: 1 } } },
      ]),
      TestAttemptModel.find({ userId: userObjId }).sort({ createdAt: -1 }).lean(),
      BookmarkModel.countDocuments({ userId: userObjId }),
    ]);

    const qCountBySubject = new Map(questionCounts.map((r) => [r._id, r.count]));
    const completedAttempts = attempts.filter((a) => a.status === "completed");
    const inProgressAttempts = attempts.filter((a) => a.status === "in_progress");

    const answeredQuestionIds = Array.from(
      new Set(
        completedAttempts.flatMap((a) =>
          a.items.filter((i) => i.selectedIndex !== null).map((i) => i.questionId.toString())
        )
      )
    );

    const questionMetaDocs =
      answeredQuestionIds.length > 0
        ? await QuestionModel.find({ _id: { $in: answeredQuestionIds } })
            .select("_id subjectSlug topicSlug correctIndex")
            .lean()
        : [];

    const questionMeta = new Map(
      questionMetaDocs.map((q) => [
        q._id.toString(),
        {
          subjectSlug: q.subjectSlug,
          topicSlug: q.topicSlug,
          correctIndex: q.correctIndex,
        },
      ])
    );

    const subjectStats = new Map<string, { attempted: number; correct: number }>();
    const topicStats = new Map<
      string,
      { subjectSlug: string; topicSlug: string; attempted: number; correct: number }
    >();

    let totalAttempted = 0;
    let totalCorrect = 0;
    let todayAttempted = 0;

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    for (const attempt of completedAttempts) {
      const isToday = attempt.submittedAt && attempt.submittedAt >= startOfToday;
      for (const item of attempt.items) {
        if (item.selectedIndex === null) continue;
        const meta = questionMeta.get(item.questionId.toString());
        if (!meta) continue;

        const isCorrect = item.selectedIndex === meta.correctIndex;
        totalAttempted += 1;
        if (isCorrect) totalCorrect += 1;
        if (isToday) todayAttempted += 1;

        const sEntry = subjectStats.get(meta.subjectSlug) ?? { attempted: 0, correct: 0 };
        sEntry.attempted += 1;
        if (isCorrect) sEntry.correct += 1;
        subjectStats.set(meta.subjectSlug, sEntry);

        const tKey = `${meta.subjectSlug}:${meta.topicSlug}`;
        const tEntry = topicStats.get(tKey) ?? {
          subjectSlug: meta.subjectSlug,
          topicSlug: meta.topicSlug,
          attempted: 0,
          correct: 0,
        };
        tEntry.attempted += 1;
        if (isCorrect) tEntry.correct += 1;
        topicStats.set(tKey, tEntry);
      }
    }

    const subjectNameMap = new Map(subjects.map((s) => [s.slug, s.name]));
    const topicNameMap = new Map<string, string>();
    for (const s of subjects) {
      for (const t of s.topics) {
        topicNameMap.set(`${s.slug}:${t.slug}`, t.name);
      }
    }

    const subjectMastery = subjects.map((s) => {
      const stats = subjectStats.get(s.slug) ?? { attempted: 0, correct: 0 };
      return {
        slug: s.slug,
        code: s.code,
        name: s.name,
        attempted: stats.attempted,
        correct: stats.correct,
        accuracy: stats.attempted > 0 ? Math.round((stats.correct / stats.attempted) * 100) : 0,
        totalQuestions: qCountBySubject.get(s.slug) ?? 0,
      };
    });

    const weakTopics = Array.from(topicStats.values())
      .filter((t) => t.attempted >= 1)
      .map((t) => ({
        subjectSlug: t.subjectSlug,
        subjectName: subjectNameMap.get(t.subjectSlug) ?? t.subjectSlug,
        topicSlug: t.topicSlug,
        topicName: topicNameMap.get(`${t.subjectSlug}:${t.topicSlug}`) ?? t.topicSlug,
        attempted: t.attempted,
        accuracy: Math.round((t.correct / t.attempted) * 100),
      }))
      .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted)
      .slice(0, 5);

    const recentAttempts = attempts.slice(0, 6).map((a) => ({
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
    }));

    return NextResponse.json({
      metrics: {
        questionsAttempted: totalAttempted,
        accuracy: totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0,
        completedTests: completedAttempts.length,
        inProgressTests: inProgressAttempts.length,
        bookmarkCount,
        todayAttempted,
        dailyGoal: user?.preferences?.dailyGoal ?? 20,
      },
      subjectMastery,
      weakTopics,
      recentAttempts,
    });
  } catch (error) {
    return handleApiError(error, "Failed to load dashboard");
  }
}
