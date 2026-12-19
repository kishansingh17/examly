import { getServerSession, type NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { connectDB, isDatabaseConfigured } from "@/lib/db";
import { UserModel } from "@/models/User";

export function isGoogleAuthConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim() &&
      process.env.NEXTAUTH_SECRET?.trim()
  );
}

const providers = isGoogleAuthConfigured()
  ? [
      GoogleProvider({
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      }),
    ]
  : [];

export const authOptions: NextAuthOptions = {
  providers,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/signin",
  },
  secret: process.env.NEXTAUTH_SECRET || "examly-unconfigured-dev-secret-placeholder",
  callbacks: {
    async signIn({ user, account }) {
      if (!user.email) return false;
      if (!isDatabaseConfigured()) return true;

      try {
        await connectDB();
        await UserModel.findOneAndUpdate(
          { email: user.email.toLowerCase() },
          {
            $set: {
              name: user.name ?? user.email.split("@")[0],
              image: user.image ?? undefined,
              googleId: account?.providerAccountId,
            },
            $setOnInsert: {
              email: user.email.toLowerCase(),
              preferences: {
                defaultMode: "study",
                defaultQuestionCount: 10,
                dailyGoal: 20,
              },
            },
          },
          { upsert: true, new: true }
        );
        return true;
      } catch (error) {
        console.error("NextAuth signIn user upsert failed:", error);
        return false;
      }
    },
    async jwt({ token, user }) {
      if (user?.email && isDatabaseConfigured()) {
        try {
          await connectDB();
          const dbUser = await UserModel.findOne({ email: user.email.toLowerCase() })
            .select("_id")
            .lean();
          if (dbUser) {
            token.userId = dbUser._id.toString();
          }
        } catch (error) {
          console.error("NextAuth jwt lookup failed:", error);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.userId) {
        session.user.id = token.userId;
      }
      return session;
    },
  },
};

export async function getAuthSession() {
  return getServerSession(authOptions);
}

/**
 * Resolves the authenticated MongoDB user ID.
 * Returns null if unauthenticated or if the database isn't connected.
 */
export async function getAuthenticatedUserId(): Promise<string | null> {
  const session = await getAuthSession();
  if (!session?.user?.email) return null;
  if (session.user.id) return session.user.id;

  if (!isDatabaseConfigured()) return null;
  await connectDB();
  const user = await UserModel.findOne({ email: session.user.email.toLowerCase() })
    .select("_id")
    .lean();
  return user ? user._id.toString() : null;
}
