import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth";
import { handleApiError, unauthorizedResponse } from "@/lib/api-error";
import { objectIdSchema, updateBookmarkSchema } from "@/lib/validations";
import { BookmarkModel } from "@/models/Bookmark";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ questionId: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const { questionId } = await context.params;
    objectIdSchema.parse(questionId);

    const body = await request.json();
    const input = updateBookmarkSchema.parse(body);

    await connectDB();

    const updated = await BookmarkModel.findOneAndUpdate(
      {
        userId: new Types.ObjectId(userId),
        questionId: new Types.ObjectId(questionId),
      },
      { $set: { note: input.note } },
      { new: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Bookmark not found" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      note: updated.note,
      updatedAt: updated.updatedAt.toISOString(),
    });
  } catch (error) {
    return handleApiError(error, "Failed to save study note");
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ questionId: string }> }
) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const { questionId } = await context.params;
    objectIdSchema.parse(questionId);

    await connectDB();

    const deleted = await BookmarkModel.findOneAndDelete({
      userId: new Types.ObjectId(userId),
      questionId: new Types.ObjectId(questionId),
    });

    if (!deleted) {
      return NextResponse.json({ error: "Bookmark not found" }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error, "Failed to remove bookmark");
  }
}
