import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import { connectDB } from "@/lib/db";
import { getAuthenticatedUserId } from "@/lib/auth";
import { handleApiError, unauthorizedResponse } from "@/lib/api-error";
import { updateSettingsSchema } from "@/lib/validations";
import { UserModel } from "@/models/User";

export async function GET() {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    await connectDB();

    const user = await UserModel.findById(new Types.ObjectId(userId))
      .select("name email image preferences createdAt")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    return NextResponse.json({
      profile: {
        name: user.name,
        email: user.email,
        image: user.image ?? null,
        createdAt: user.createdAt.toISOString(),
      },
      preferences: user.preferences ?? {
        defaultMode: "study",
        defaultQuestionCount: 10,
        dailyGoal: 20,
      },
    });
  } catch (error) {
    return handleApiError(error, "Failed to load settings");
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) return unauthorizedResponse();

    const body = await request.json();
    const input = updateSettingsSchema.parse(body);

    await connectDB();

    const user = await UserModel.findByIdAndUpdate(
      new Types.ObjectId(userId),
      {
        $set: {
          "preferences.defaultMode": input.defaultMode,
          "preferences.defaultQuestionCount": input.defaultQuestionCount,
          "preferences.dailyGoal": input.dailyGoal,
        },
      },
      { new: true }
    )
      .select("preferences")
      .lean();

    if (!user) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    return NextResponse.json({
      ok: true,
      preferences: user.preferences,
    });
  } catch (error) {
    return handleApiError(error, "Failed to save preferences");
  }
}
