import Link from "next/link";
import { eq } from "drizzle-orm";
import { AlertCircle, Building2, FileCheck2, FolderKanban, Plus, Sparkles } from "lucide-react";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { users } from "@/lib/schema";
import { listProposals } from "@/lib/actions/proposals";
import { getCompanyProfile } from "@/lib/actions/profile";
import { ProposalListClient } from "@/components/dashboard/ProposalListClient";

export default async function DashboardPage() {
  const session = await auth();
  const userId = session?.user?.id!;

  const [proposalsList, profile, dbUser] = await Promise.all([
    listProposals(),
    getCompanyProfile(),
    db.query.users.findFirst({ where: eq(users.id, userId) }),
  ]);

  const unlockedCount = proposalsList.filter((p) => p.isUnlocked).length;

  return (
    <div className="mx-auto max-w-6xl space-y-8 p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Proposals & Bids</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your active pitches, tenders, and grant applications.
          </p>
        </div>
        <Link
          href="/proposals/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Proposal / Bid
        </Link>
      </div>

      {/* Onboarding Banner if Company Profile Missing */}
      {!profile && (
        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <h2 className="text-sm font-bold text-amber-950">
                Set up your Company Profile first (takes 2 minutes)
              </h2>
              <p className="mt-0.5 text-xs text-amber-800">
                Add your company name, logo, CAC/TIN compliance status, and past projects once so
                BidDesk brands every proposal automatically.
              </p>
            </div>
          </div>
          <Link
            href="/profile"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-950 transition-colors"
          >
            <Building2 className="h-3.5 w-3.5" />
            Complete Profile
          </Link>
        </div>
      )}

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Proposals</span>
            <FolderKanban className="h-4 w-4 text-teal-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{proposalsList.length}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Unlocked Exports</span>
            <FileCheck2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">{unlockedCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-xs font-semibold uppercase tracking-wider">Export Balance</span>
            <Sparkles className="h-4 w-4 text-amber-500" />
          </div>
          <p className="mt-2 text-3xl font-extrabold text-slate-900">
            {dbUser?.plan === "pro" ? "Unlimited" : dbUser?.exportCredits ?? 0}
          </p>
        </div>
      </div>

      {/* Proposal Table */}
      <ProposalListClient initialProposals={proposalsList} />
    </div>
  );
}
