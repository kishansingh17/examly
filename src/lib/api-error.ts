import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DatabaseNotConfiguredError } from "@/lib/db";

export function handleApiError(error: unknown, fallbackMessage = "Something went wrong") {
  if (error instanceof ZodError) {
    return NextResponse.json(
      {
        error: "Invalid request data",
        details: error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  if (error instanceof DatabaseNotConfiguredError) {
    return NextResponse.json(
      {
        error: "Database is not configured. Add MONGODB_URI to your environment to continue.",
        code: "DB_NOT_CONFIGURED",
      },
      { status: 503 }
    );
  }

  if (error instanceof Error) {
    if (error.name === "MongooseServerSelectionError" || error.name === "MongoNetworkError") {
      return NextResponse.json(
        {
          error: "Could not reach MongoDB. Check your connection string and try again.",
          code: "DB_UNREACHABLE",
        },
        { status: 503 }
      );
    }
    if (error.name === "CastError") {
      return NextResponse.json({ error: "Invalid identifier format" }, { status: 400 });
    }
  }

  console.error(fallbackMessage, error);
  return NextResponse.json({ error: fallbackMessage }, { status: 500 });
}

export function unauthorizedResponse() {
  return NextResponse.json({ error: "Sign in required to access this resource." }, { status: 401 });
}
