"use server";

import { revalidatePath } from "next/cache";
import { and, desc, eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { proposals, users } from "@/lib/schema";
import { safeJsonParse } from "@/lib/utils";
import {
  DEFAULT_PAYMENT_MILESTONES,
  DEFAULT_SIGNATORY,
  type CurrencyCode,
  type PaymentMilestone,
  type PricingItem,
  type ProposalData,
  type ProposalSection,
  type ProposalStatus,
  type ProposalType,
  type RequirementItem,
  type SignatoryInfo,
  type TemplateStyle,
} from "@/lib/types";

function mapProposalRow(row: typeof proposals.$inferSelect): ProposalData {
  return {
    id: row.id,
    userId: row.userId,
    companyProfileId: row.companyProfileId,
    title: row.title,
    clientName: row.clientName,
    type: row.type as ProposalType,
    currency: row.currency as CurrencyCode,
    status: row.status as ProposalStatus,
    briefText: row.briefText,
    sourceFileName: row.sourceFileName,
    requirements: safeJsonParse<RequirementItem[]>(row.requirements, []),
    sections: safeJsonParse<ProposalSection[]>(row.sections, []),
    pricingItems: safeJsonParse<PricingItem[]>(row.pricingItems, []),
    vatEnabled: row.vatEnabled ?? true,
    vatRate: Number.isFinite(Number(row.vatRate)) ? Number(row.vatRate) : 7.5,
    paymentMilestones: safeJsonParse<PaymentMilestone[]>(
      row.paymentMilestones,
      DEFAULT_PAYMENT_MILESTONES
    ),
    signatory: {
      ...DEFAULT_SIGNATORY,
      ...safeJsonParse<Partial<SignatoryInfo>>(row.signatory, {}),
    },
    templateStyle: row.templateStyle as TemplateStyle,
    isUnlocked: Boolean(row.isUnlocked),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function listProposals(): Promise<ProposalData[]> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return [];

  const rows = await db.query.proposals.findMany({
    where: eq(proposals.userId, userId),
    orderBy: [desc(proposals.updatedAt)],
  });

  return rows.map(mapProposalRow);
}

export async function getProposalById(id: string): Promise<ProposalData | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  const row = await db.query.proposals.findFirst({
    where: and(eq(proposals.id, id), eq(proposals.userId, userId)),
  });

  return row ? mapProposalRow(row) : null;
}

export async function updateProposal(
  id: string,
  patch: Partial<{
    title: string;
    clientName: string;
    currency: CurrencyCode;
    status: ProposalStatus;
    templateStyle: TemplateStyle;
    requirements: RequirementItem[];
    sections: ProposalSection[];
    pricingItems: PricingItem[];
    vatEnabled: boolean;
    vatRate: number;
    paymentMilestones: PaymentMilestone[];
    signatory: SignatoryInfo;
  }>
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { success: false, error: "Unauthorized" };

  try {
    const updateValues: Record<string, any> = { updatedAt: new Date() };
    if (patch.title !== undefined) updateValues.title = patch.title;
    if (patch.clientName !== undefined) updateValues.clientName = patch.clientName;
    if (patch.currency !== undefined) updateValues.currency = patch.currency;
    if (patch.status !== undefined) updateValues.status = patch.status;
    if (patch.templateStyle !== undefined) updateValues.templateStyle = patch.templateStyle;
    if (patch.requirements !== undefined)
      updateValues.requirements = JSON.stringify(patch.requirements);
    if (patch.sections !== undefined) updateValues.sections = JSON.stringify(patch.sections);
    if (patch.pricingItems !== undefined)
      updateValues.pricingItems = JSON.stringify(patch.pricingItems);
    if (patch.vatEnabled !== undefined) updateValues.vatEnabled = patch.vatEnabled;
    if (patch.vatRate !== undefined) updateValues.vatRate = String(patch.vatRate);
    if (patch.paymentMilestones !== undefined)
      updateValues.paymentMilestones = JSON.stringify(patch.paymentMilestones);
    if (patch.signatory !== undefined) updateValues.signatory = JSON.stringify(patch.signatory);

    await db
      .update(proposals)
      .set(updateValues)
      .where(and(eq(proposals.id, id), eq(proposals.userId, userId)));

    revalidatePath(`/proposals/${id}`);
    revalidatePath("/dashboard");
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to update proposal." };
  }
}

export async function deleteProposal(id: string): Promise<{ success: boolean }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { success: false };

  await db
    .delete(proposals)
    .where(and(eq(proposals.id, id), eq(proposals.userId, userId)));

  revalidatePath("/dashboard");
  return { success: true };
}

export async function unlockProposalForExport(
  proposalId: string
): Promise<{ success: boolean; unlocked: boolean; remainingCredits?: number; error?: string }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { success: false, unlocked: false, error: "Unauthorized" };

  const [userRow, proposalRow] = await Promise.all([
    db.query.users.findFirst({ where: eq(users.id, userId) }),
    db.query.proposals.findFirst({
      where: and(eq(proposals.id, proposalId), eq(proposals.userId, userId)),
    }),
  ]);

  if (!userRow || !proposalRow) {
    return { success: false, unlocked: false, error: "Proposal not found." };
  }

  if (proposalRow.isUnlocked || userRow.plan === "pro") {
    if (!proposalRow.isUnlocked) {
      await db
        .update(proposals)
        .set({ isUnlocked: true, status: "exported", updatedAt: new Date() })
        .where(eq(proposals.id, proposalId));
    }
    return { success: true, unlocked: true, remainingCredits: userRow.exportCredits };
  }

  if (userRow.exportCredits > 0) {
    const newCredits = userRow.exportCredits - 1;
    await db
      .update(users)
      .set({ exportCredits: newCredits })
      .where(eq(users.id, userId));

    await db
      .update(proposals)
      .set({ isUnlocked: true, status: "exported", updatedAt: new Date() })
      .where(eq(proposals.id, proposalId));

    revalidatePath(`/proposals/${proposalId}`);
    revalidatePath("/dashboard");
    revalidatePath("/billing");
    return { success: true, unlocked: true, remainingCredits: newCredits };
  }

  return {
    success: false,
    unlocked: false,
    remainingCredits: 0,
    error: "No export credits remaining. Purchase a Starter Pack (₦7,500) or upgrade to Agency Pro.",
  };
}
