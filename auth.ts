import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db";
import { accounts, sessions, users, verificationTokens } from "@/lib/schema";

const UNLIMITED_EMAILS = new Set(
  [
    "fajostech@gmail.com",
    ...(process.env.UNLIMITED_EMAILS || "").split(","),
  ]
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
);

const providers: any[] = [
  Credentials({
    id: "workspace-email",
    name: "Workspace Email",
    credentials: {
      email: { label: "Work Email", type: "email" },
      name: { label: "Full Name", type: "text" },
    },
    async authorize(credentials) {
      const email = String(credentials?.email || "").trim().toLowerCase();
      const name = String(credentials?.name || "").trim();
      if (!email || !email.includes("@")) return null;

      const isUnlimited = UNLIMITED_EMAILS.has(email);

      let existing = await db.query.users.findFirst({
        where: eq(users.email, email),
      });

      if (!existing) {
        const id = uuidv4();
        await db.insert(users).values({
          id,
          email,
          name: name || email.split("@")[0],
          plan: isUnlimited ? "pro" : "free",
          exportCredits: isUnlimited ? 999999 : 1,
          createdAt: new Date(),
        });
        existing = await db.query.users.findFirst({
          where: eq(users.id, id),
        });
      } else if (isUnlimited && existing.plan !== "pro") {
        await db
          .update(users)
          .set({ plan: "pro", exportCredits: 999999 })
          .where(eq(users.id, existing.id));
      }

      if (!existing) return null;
      return {
        id: existing.id,
        email: existing.email,
        name: existing.name,
        image: existing.image,
      };
    },
  }),
];

if (process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET) {
  providers.unshift(
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

if (process.env.AUTH_GITHUB_ID && process.env.AUTH_GITHUB_SECRET) {
  providers.unshift(
    GitHub({
      allowDangerousEmailAccountLinking: true,
    })
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: DrizzleAdapter(db, {
    usersTable: users,
    accountsTable: accounts,
    sessionsTable: sessions,
    verificationTokensTable: verificationTokens,
  }),
  session: { strategy: "jwt" },
  providers,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async signIn({ user }) {
      const email = String(user?.email || "").trim().toLowerCase();
      if (email && UNLIMITED_EMAILS.has(email)) {
        await db
          .update(users)
          .set({ plan: "pro", exportCredits: 999999 })
          .where(eq(users.email, email));
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.sub = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
  },
});
