import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { getProposalById } from "@/lib/actions/proposals";
import { getCompanyProfile } from "@/lib/actions/profile";
import { ProposalWorkspace } from "@/components/proposals/ProposalWorkspace";

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const userId = session?.user?.id!;

  const [proposal, profile, dbUser] = await Promise.all([
    getProposalById(id),
    getCompanyProfile(),
    db.query.users.findFirst({ where: eq(users.id, userId) }),
  ]);

  if (!proposal) {
    notFound();
  }

  return (
    <ProposalWorkspace
      initialProposal={proposal}
      profile={profile}
      userPlan={dbUser?.plan || "free"}
      initialCredits={dbUser?.exportCredits ?? 0}
    />
  );
}
