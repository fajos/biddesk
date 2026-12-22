import { generateText } from "ai";
import { and, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { companyProfiles, proposals } from "@/lib/schema";
import { getActiveModel, hasAnyAiKey } from "@/lib/ai";

export const maxDuration = 45;

export async function POST(req: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const { proposalId, sectionTitle, currentContent, instruction } = await req.json();

    const proposal = await db.query.proposals.findFirst({
      where: and(eq(proposals.id, proposalId), eq(proposals.userId, userId)),
    });
    if (!proposal) return Response.json({ error: "Proposal not found." }, { status: 404 });

    if (!hasAnyAiKey()) {
      return Response.json({
        content: `${currentContent}\n\n[AI Regeneration Note: Add an AI provider API key in .env.local to regenerate sections with live AI.]`,
      });
    }

    const profile = await db.query.companyProfiles.findFirst({
      where: eq(companyProfiles.userId, userId),
    });

    const { text } = await generateText({
      model: getActiveModel(false),
      prompt: `You are a senior Bid & Proposal Director. Rewrite and improve ONLY the "${sectionTitle}" section of this proposal.

PROPOSAL: ${proposal.title}
CLIENT: ${proposal.clientName || "Client"}
TYPE: ${proposal.type}
COMPANY: ${profile?.name || "Our Organization"} — ${profile?.overview || ""}
BRIEF CONTEXT:
${proposal.briefText.slice(0, 6000)}

CURRENT SECTION CONTENT:
${currentContent}

USER INSTRUCTION:
${instruction || "Make this section sharper, more persuasive, concrete, and executive-ready."}

Return ONLY the rewritten section text (no markdown heading for the section title, no JSON, no preamble).`,
    });

    return Response.json({ content: text.trim() });
  } catch (err: any) {
    console.error("[Regenerate Section Error]:", err);
    return Response.json(
      { error: err?.message || "Failed to regenerate section." },
      { status: 500 }
    );
  }
}
