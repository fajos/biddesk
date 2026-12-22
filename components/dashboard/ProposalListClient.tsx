"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";
import { deleteProposal } from "@/lib/actions/proposals";
import { formatCurrency } from "@/lib/utils";
import { PROPOSAL_TYPE_LABELS, type ProposalData } from "@/lib/types";

export function ProposalListClient({ initialProposals }: { initialProposals: ProposalData[] }) {
  const router = useRouter();
  const [items, setItems] = useState<ProposalData[]>(initialProposals);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this proposal permanently?")) return;
    setDeletingId(id);
    const res = await deleteProposal(id);
    if (res.success) {
      setItems((prev) => prev.filter((p) => p.id !== id));
      router.refresh();
    }
    setDeletingId(null);
  };

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-700">
          <FileText className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">No proposals yet</h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-500">
          Upload an RFP PDF, paste a client brief, or start a grant business plan to generate your
          first submission-ready proposal.
        </p>
        <Link
          href="/proposals/new"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Create First Proposal
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-6 py-3.5">Proposal / Bid</th>
              <th className="px-6 py-3.5">Type</th>
              <th className="px-6 py-3.5">Compliance</th>
              <th className="px-6 py-3.5">Total Value</th>
              <th className="px-6 py-3.5">Status</th>
              <th className="px-6 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((p) => {
              const total = p.pricingItems.reduce(
                (sum, item) => sum + item.quantity * item.unitPrice,
                0
              );
              const addressed = p.requirements.filter((r) => r.addressed).length;
              const reqTotal = p.requirements.length;
              const typeMeta = PROPOSAL_TYPE_LABELS[p.type] || PROPOSAL_TYPE_LABELS.agency_proposal;

              return (
                <tr key={p.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-6 py-4">
                    <Link
                      href={`/proposals/${p.id}`}
                      className="font-semibold text-slate-900 hover:text-teal-700 transition-colors"
                    >
                      {p.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {p.clientName || "No client specified"} • Updated{" "}
                      {new Date(p.updatedAt).toLocaleDateString()}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {typeMeta.badge}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                      <CheckCircle2 className="h-4 w-4 text-teal-600" />
                      {addressed}/{reqTotal} met
                    </div>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {formatCurrency(total, p.currency)}
                  </td>
                  <td className="px-6 py-4">
                    {p.isUnlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3 w-3" />
                        Unlocked
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700">
                        <Clock className="h-3 w-3" />
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/proposals/${p.id}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-teal-600 hover:text-teal-700 transition-colors"
                      >
                        Open
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(p.id)}
                        disabled={deletingId === p.id}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Delete proposal"
                      >
                        {deletingId === p.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
