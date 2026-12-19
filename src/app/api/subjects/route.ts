import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { handleApiError } from "@/lib/api-error";
import { SubjectModel } from "@/models/Subject";
import { QuestionModel } from "@/models/Question";

export async function GET() {
  try {
    await connectDB();

    const [subjects, counts] = await Promise.all([
      SubjectModel.find().sort({ order: 1, code: 1 }).lean(),
      QuestionModel.aggregate<{ _id: { subjectSlug: string; topicSlug: string }; count: number }>([
        {
          $group: {
            _id: { subjectSlug: "$subjectSlug", topicSlug: "$topicSlug" },
            count: { $sum: 1 },
          },
        },
      ]),
    ]);

    const subjectTotal = new Map<string, number>();
    const topicTotal = new Map<string, number>();

    for (const row of counts) {
      const { subjectSlug, topicSlug } = row._id;
      subjectTotal.set(subjectSlug, (subjectTotal.get(subjectSlug) ?? 0) + row.count);
      topicTotal.set(`${subjectSlug}:${topicSlug}`, row.count);
    }

    const payload = subjects.map((s) => ({
      id: s._id.toString(),
      slug: s.slug,
      code: s.code,
      name: s.name,
      shortDescription: s.shortDescription,
      semester: s.semester,
      order: s.order,
      questionCount: subjectTotal.get(s.slug) ?? 0,
      topics: s.topics.map((t) => ({
        slug: t.slug,
        name: t.name,
        description: t.description,
        questionCount: topicTotal.get(`${s.slug}:${t.slug}`) ?? 0,
      })),
    }));

    return NextResponse.json({ subjects: payload });
  } catch (error) {
    return handleApiError(error, "Failed to load subjects");
  }
}
