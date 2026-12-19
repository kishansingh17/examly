import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth";
import { handleApiError, unauthorizedResponse } from "@/lib/api-error";
import { createBookmarkSchema } from "@/lib/validations";
import { BookmarkModel } from "@/models/Bookmark";
import { QuestionModel } from "@/models/Question";
import { SubjectModel } from "@/models/Subject";

export async function GET(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const subject = request.nextUrl.searchParams.get("subject");
    await connectDB();

    const filter: Record<string, unknown> = { userId: new Types.ObjectId(userId) };
    if (subject && subject !== "all") {
      filter.subjectSlug = subject;
    }

    const bookmarks = await BookmarkModel.find(filter).sort({ updatedAt: -1 }).lean();
    const questionIds = bookmarks.map((b) => b.questionId);
    const subjectSlugs = Array.from(new Set(bookmarks.map((b) => b.subjectSlug)));

    const [questions, subjects] = await Promise.all([
      QuestionModel.find({ _id: { $in: questionIds } }).lean(),
      SubjectModel.find({ slug: { $in: subjectSlugs } }).lean(),
    ]);

    const qMap = new Map(questions.map((q) => [q._id.toString(), q]));
    const sMap = new Map(subjects.map((s) => [s.slug, s]));

    const items = bookmarks
      .map((b) => {
        const q = qMap.get(b.questionId.toString());
        if (!q) return null;
        const s = sMap.get(b.subjectSlug);
        const topic = s?.topics.find((t) => t.slug === b.topicSlug);

        return {
          id: b._id.toString(),
          questionId: b.questionId.toString(),
          subjectSlug: b.subjectSlug,
          subjectName: s?.name ?? b.subjectSlug,
          topicSlug: b.topicSlug,
          topicName: topic?.name ?? b.topicSlug,
          note: b.note,
          createdAt: b.createdAt.toISOString(),
          updatedAt: b.updatedAt.toISOString(),
          question: {
            id: q._id.toString(),
            subjectSlug: q.subjectSlug,
            topicSlug: q.topicSlug,
            topicName: topic?.name ?? b.topicSlug,
            prompt: q.prompt,
            codeSnippet: q.codeSnippet,
            options: q.options,
            correctIndex: q.correctIndex,
            explanation: q.explanation,
            difficulty: q.difficulty,
            examTag: q.examTag,
            bookmarked: true,
          },
        };
      })
      .filter(Boolean);

    return NextResponse.json({ bookmarks: items });
  } catch (error) {
    return handleApiError(error, "Failed to load bookmarks");
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const body = await request.json();
    const input = createBookmarkSchema.parse(body);

    await connectDB();

    const question = await QuestionModel.findById(input.questionId)
      .select("_id subjectSlug topicSlug")
      .lean();
    if (!question) {
      return NextResponse.json({ error: "Question not found" }, { status: 404 });
    }

    const userObjId = new Types.ObjectId(userId);
    const existing = await BookmarkModel.findOne({
      userId: userObjId,
      questionId: question._id,
    });

    if (existing) {
      await existing.deleteOne();
      return NextResponse.json({ bookmarked: false });
    }

    const created = await BookmarkModel.create({
      userId: userObjId,
      questionId: question._id,
      subjectSlug: question.subjectSlug,
      topicSlug: question.topicSlug,
      note: input.note,
    });

    return NextResponse.json(
      {
        bookmarked: true,
        id: created._id.toString(),
      },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error, "Failed to update bookmark");
  }
}
