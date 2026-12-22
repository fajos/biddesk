import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { UNLIMITED_EMAILS } from "@/auth";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body?.email || "").trim().toLowerCase();
    const name = String(body?.name || "").trim();
    const password = String(body?.password || "");

    if (!email || !email.includes("@")) {
      return Response.json({ error: "Please enter a valid work email." }, { status: 400 });
    }
    if (password.length < 8) {
      return Response.json(
        { error: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    const existing = await db.query.users.findFirst({
      where: eq(users.email, email),
    });

    const passwordHash = await bcrypt.hash(password, 10);
    const isUnlimited = UNLIMITED_EMAILS.has(email);

    if (existing) {
      // Allow legacy passwordless dev accounts to claim their password once
      if (!existing.passwordHash) {
        await db
          .update(users)
          .set({
            passwordHash,
            name: name || existing.name || email.split("@")[0],
            ...(isUnlimited ? { plan: "pro", exportCredits: 999999 } : {}),
          })
          .where(eq(users.id, existing.id));
        return Response.json({ success: true });
      }
      return Response.json(
        { error: "An account with this email already exists. Please sign in instead." },
        { status: 409 }
      );
    }

    await db.insert(users).values({
      id: uuidv4(),
      email,
      name: name || email.split("@")[0],
      passwordHash,
      plan: isUnlimited ? "pro" : "free",
      exportCredits: isUnlimited ? 999999 : 1,
      createdAt: new Date(),
    });

    return Response.json({ success: true });
  } catch (err: any) {
    console.error("[Register Error]:", err);
    return Response.json(
      { error: err?.message || "Failed to create account." },
      { status: 500 }
    );
  }
}
