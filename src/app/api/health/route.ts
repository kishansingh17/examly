import { NextResponse } from "next/server";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { isGoogleAuthConfigured } from "@/lib/auth";
import { SubjectModel } from "@/models/Subject";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  const authConfigured = isGoogleAuthConfigured();
  let dbConnected = false;
  let subjectCount = 0;

  if (dbConfigured) {
    try {
      await connectDB();
      dbConnected = true;
      subjectCount = await SubjectModel.countDocuments();
    } catch {
      dbConnected = false;
    }
  }

  return NextResponse.json({
    ok: dbConnected,
    database: {
      configured: dbConfigured,
      connected: dbConnected,
      seeded: subjectCount > 0,
      subjectCount,
    },
    auth: {
      googleConfigured: authConfigured,
    },
  });
}
