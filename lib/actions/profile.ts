"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { v4 as uuidv4 } from "uuid";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { companyProfiles } from "@/lib/schema";
import { safeJsonParse } from "@/lib/utils";
import {
  DEFAULT_COMPLIANCE_DOCS,
  type CompanyProfileData,
  type ComplianceDocStatus,
  type PastProject,
  type TeamMember,
} from "@/lib/types";

export async function getCompanyProfile(): Promise<CompanyProfileData | null> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  const row = await db.query.companyProfiles.findFirst({
    where: eq(companyProfiles.userId, userId),
  });

  if (!row) return null;

  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    tagline: row.tagline,
    website: row.website,
    email: row.email,
    phone: row.phone,
    address: row.address,
    logoDataUrl: row.logoDataUrl,
    brandColor: row.brandColor,
    registrationNumber: row.registrationNumber,
    taxId: row.taxId,
    complianceDocs: {
      ...DEFAULT_COMPLIANCE_DOCS,
      ...safeJsonParse<Partial<ComplianceDocStatus>>(row.complianceDocs, {}),
    },
    overview: row.overview,
    services: safeJsonParse<string[]>(row.services, []),
    pastProjects: safeJsonParse<PastProject[]>(row.pastProjects, []),
    teamMembers: safeJsonParse<TeamMember[]>(row.teamMembers, []),
  };
}

export async function saveCompanyProfile(
  input: Omit<CompanyProfileData, "id" | "userId">
): Promise<{ success: boolean; id?: string; error?: string }> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { success: false, error: "Unauthorized" };

  if (!input.name.trim()) {
    return { success: false, error: "Company name is required." };
  }

  try {
    const existing = await db.query.companyProfiles.findFirst({
      where: eq(companyProfiles.userId, userId),
    });

    const now = new Date();
    const payload = {
      name: input.name.trim(),
      tagline: input.tagline.trim(),
      website: input.website.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      address: input.address.trim(),
      logoDataUrl: input.logoDataUrl || null,
      brandColor: input.brandColor || "#0f766e",
      registrationNumber: input.registrationNumber.trim(),
      taxId: input.taxId.trim(),
      complianceDocs: JSON.stringify(input.complianceDocs || DEFAULT_COMPLIANCE_DOCS),
      overview: input.overview.trim(),
      services: JSON.stringify(input.services || []),
      pastProjects: JSON.stringify(input.pastProjects || []),
      teamMembers: JSON.stringify(input.teamMembers || []),
      updatedAt: now,
    };

    if (existing) {
      await db
        .update(companyProfiles)
        .set(payload)
        .where(eq(companyProfiles.id, existing.id));
      revalidatePath("/profile");
      revalidatePath("/dashboard");
      revalidatePath("/proposals/new");
      return { success: true, id: existing.id };
    } else {
      const id = uuidv4();
      await db.insert(companyProfiles).values({
        id,
        userId,
        ...payload,
        createdAt: now,
      });
      revalidatePath("/profile");
      revalidatePath("/dashboard");
      revalidatePath("/proposals/new");
      return { success: true, id };
    }
  } catch (err: any) {
    return { success: false, error: err?.message || "Failed to save company profile." };
  }
}
