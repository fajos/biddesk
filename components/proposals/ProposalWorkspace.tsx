"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { v4 as uuidv4 } from "uuid";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Download,
  Eye,
  FileDown,
  FileText,
  Loader2,
  Lock,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Trash2,
} from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";
import { unlockProposalForExport, updateProposal } from "@/lib/actions/proposals";
import { exportProposalToDocx } from "@/lib/export/docx";
import { exportProposalToPdf } from "@/lib/export/pdf";
import {
  PROPOSAL_TYPE_LABELS,
  type CompanyProfileData,
  type CurrencyCode,
  type PaymentMilestone,
  type PricingItem,
  type ProposalData,
  type ProposalSection,
  type RequirementItem,
  type SignatoryInfo,
} from "@/lib/types";

interface ProposalWorkspaceProps {
  initialProposal: ProposalData;
  profile: CompanyProfileData | null;
  userPlan: string;
  initialCredits: number;
}

export function ProposalWorkspace({
  initialProposal,
  profile,
  userPlan,
  initialCredits,
}: ProposalWorkspaceProps) {
  const router = useRouter();
  const [title, setTitle] = useState(initialProposal.title);
  const [clientName, setClientName] = useState(initialProposal.clientName);
  const [currency, setCurrency] = useState<CurrencyCode>(initialProposal.currency);
  const [sections, setSections] = useState<ProposalSection[]>(initialProposal.sections);
  const [requirements, setRequirements] = useState<RequirementItem[]>(initialProposal.requirements);
  const [pricingItems, setPricingItems] = useState<PricingItem[]>(initialProposal.pricingItems);
  const [vatEnabled, setVatEnabled] = useState<boolean>(initialProposal.vatEnabled);
  const [vatRate, setVatRate] = useState<number>(initialProposal.vatRate || 7.5);
  const [paymentMilestones, setPaymentMilestones] = useState<PaymentMilestone[]>(
    initialProposal.paymentMilestones
  );
  const [signatory, setSignatory] = useState<SignatoryInfo>(initialProposal.signatory);
  const [isUnlocked, setIsUnlocked] = useState(
    initialProposal.isUnlocked || userPlan === "pro"
  );
  const [credits, setCredits] = useState(initialCredits);

  const [activeTab, setActiveTab] = useState<"sections" | "pricing" | "compliance" | "preview">(
    "sections"
  );
  const [activeSectionId, setActiveSectionId] = useState<string>(sections[0]?.id || "");
  const [regenInstruction, setRegenInstruction] = useState("");
  const [regeneratingId, setRegeneratingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [exporting, setExporting] = useState<"docx" | "pdf" | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const activeSection = sections.find((s) => s.id === activeSectionId) || sections[0];
  const addressedCount = requirements.filter((r) => r.addressed).length;
  const subtotal = pricingItems.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);
  const vatAmount = vatEnabled ? (subtotal * vatRate) / 100 : 0;
  const grandTotal = subtotal + vatAmount;
  const milestonePctTotal = paymentMilestones.reduce((sum, m) => sum + m.percentage, 0);
  const typeMeta = PROPOSAL_TYPE_LABELS[initialProposal.type] || PROPOSAL_TYPE_LABELS.agency_proposal;

  const buildCurrentProposal = (): ProposalData => ({
    ...initialProposal,
    title,
    clientName,
    currency,
    sections,
    requirements,
    pricingItems,
    vatEnabled,
    vatRate,
    paymentMilestones,
    signatory,
    isUnlocked,
  });

  const handleSave = async () => {
    setSaving(true);
    const res = await updateProposal(initialProposal.id, {
      title,
      clientName,
      currency,
      sections,
      requirements,
      pricingItems,
      vatEnabled,
      vatRate,
      paymentMilestones,
      signatory,
    });
    setSaving(false);
    if (res.success) {
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2500);
    }
  };

  const handleRegenerateSection = async (section: ProposalSection) => {
    setRegeneratingId(section.id);
    try {
      const res = await fetch("/api/proposals/regenerate-section", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          proposalId: initialProposal.id,
          sectionTitle: section.title,
          currentContent: section.content,
          instruction: regenInstruction.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.content) {
        const updated = sections.map((s) =>
          s.id === section.id ? { ...s, content: data.content } : s
        );
        setSections(updated);
        setRegenInstruction("");
        await updateProposal(initialProposal.id, { sections: updated });
      }
    } finally {
      setRegeneratingId(null);
    }
  };

  const handleExport = async (format: "docx" | "pdf", asPreview = false) => {
    setExportError(null);
    await handleSave();

    let watermarked = asPreview;

    if (!asPreview && !isUnlocked) {
      if (userPlan === "pro" || credits > 0) {
        const unlockRes = await unlockProposalForExport(initialProposal.id);
        if (!unlockRes.success) {
          setExportError(unlockRes.error || "Could not unlock proposal.");
          return;
        }
        setIsUnlocked(true);
        if (typeof unlockRes.remainingCredits === "number") {
          setCredits(unlockRes.remainingCredits);
        }
        router.refresh();
      } else {
        setExportModalOpen(true);
        return;
      }
    }

    setExporting(format);
    try {
      const current = buildCurrentProposal();
      if (format === "docx") {
        await exportProposalToDocx(current, profile, watermarked);
      } else {
        exportProposalToPdf(current, profile, watermarked);
      }
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      {/* Top Action Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white px-6 py-3.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="truncate bg-transparent text-base font-bold text-slate-900 focus:outline-none focus:underline"
                />
                <span className="shrink-0 rounded-md bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-800">
                  {typeMeta.badge}
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Client:</span>
                <input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Client name"
                  className="bg-transparent font-medium text-slate-700 focus:outline-none focus:underline"
                />
                <span>•</span>
                <span className="font-semibold text-teal-700">
                  {formatCurrency(grandTotal, currency)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {savedToast && (
              <span className="text-xs font-semibold text-emerald-700">Saved</span>
            )}
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save
            </button>

            <button
              type="button"
              onClick={() => handleExport("docx", false)}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60"
            >
              {exporting === "docx" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <FileDown className="h-3.5 w-3.5" />
              )}
              Export Word (.docx)
            </button>

            <button
              type="button"
              onClick={() => handleExport("pdf", false)}
              disabled={exporting !== null}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 disabled:opacity-60"
            >
              {exporting === "pdf" ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Download className="h-3.5 w-3.5" />
              )}
              Export PDF
            </button>
          </div>
        </div>
      </header>

      {/* Workspace Tabs */}
      <div className="border-b border-slate-200 bg-white px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex gap-6">
            {[
              { id: "sections", label: `Sections (${sections.length})`, icon: FileText },
              {
                id: "pricing",
                label: `Budget & Pricing (${formatCurrency(grandTotal, currency)})`,
                icon: Sparkles,
              },
              {
                id: "compliance",
                label: `Compliance Checklist (${addressedCount}/${requirements.length})`,
                icon: ShieldCheck,
              },
              {
                id: "preview",
                label: "Document Preview",
                icon: Eye,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "flex items-center gap-2 border-b-2 py-3 text-xs font-bold transition-colors",
                  activeTab === tab.id
                    ? "border-teal-700 text-teal-800"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                )}
              >
                <tab.icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="hidden items-center gap-2 text-xs sm:flex">
            {isUnlocked ? (
              <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Unwatermarked Export Unlocked
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Lock className="h-3.5 w-3.5" />
                {credits > 0
                  ? `Exporting uses 1 credit (${credits} left)`
                  : "0 credits — preview only"}
              </span>
            )}
          </div>
        </div>
      </div>

      {exportError && (
        <div className="mx-auto mt-4 w-full max-w-7xl px-6">
          <p className="rounded-xl bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
            {exportError}
          </p>
        </div>
      )}

      {/* Main Content Area */}
      <div className="mx-auto w-full max-w-7xl flex-1 p-6">
        {activeTab === "sections" && (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Section Navigator */}
            <div className="space-y-2 lg:col-span-4">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Document Outline
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newSec: ProposalSection = {
                      id: uuidv4(),
                      title: "New Custom Section",
                      content: "",
                      order: sections.length,
                    };
                    setSections((prev) => [...prev, newSec]);
                    setActiveSectionId(newSec.id);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Section
                </button>
              </div>

              <div className="space-y-1.5">
                {sections.map((sec, idx) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => setActiveSectionId(sec.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm transition-all",
                      activeSection?.id === sec.id
                        ? "border-teal-700 bg-teal-50/70 font-semibold text-teal-950 shadow-sm"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    )}
                  >
                    <span className="truncate">
                      {idx + 1}. {sec.title}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Active Section Editor */}
            {activeSection && (
              <div className="space-y-4 lg:col-span-8">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
                    <input
                      value={activeSection.title}
                      onChange={(e) =>
                        setSections((prev) =>
                          prev.map((s) =>
                            s.id === activeSection.id ? { ...s, title: e.target.value } : s
                          )
                        )
                      }
                      className="flex-1 text-lg font-bold text-slate-900 focus:outline-none"
                    />
                    {sections.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const remaining = sections.filter((s) => s.id !== activeSection.id);
                          setSections(remaining);
                          setActiveSectionId(remaining[0]?.id || "");
                        }}
                        className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        title="Delete section"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <textarea
                    rows={15}
                    value={activeSection.content}
                    onChange={(e) =>
                      setSections((prev) =>
                        prev.map((s) =>
                          s.id === activeSection.id ? { ...s, content: e.target.value } : s
                        )
                      )
                    }
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-sm leading-relaxed text-slate-800 focus:border-teal-600 focus:bg-white focus:outline-none"
                  />

                  {/* AI Section Regeneration Bar */}
                  <div className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row">
                    <input
                      value={regenInstruction}
                      onChange={(e) => setRegenInstruction(e.target.value)}
                      placeholder="Optional AI instruction (e.g. 'Make it more concise' or 'Add 3 concrete KPIs')..."
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
                    />
                    <button
                      type="button"
                      disabled={regeneratingId === activeSection.id}
                      onClick={() => handleRegenerateSection(activeSection)}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      {regeneratingId === activeSection.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                      Regenerate Section
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "pricing" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Commercial & Budget Schedule
                </h2>
                <p className="text-xs text-slate-500">
                  Rendered as a styled, branded financial table in your exported DOCX and PDF.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                  className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800"
                >
                  <option value="NGN">NGN (₦)</option>
                  <option value="USD">USD ($)</option>
                  <option value="GBP">GBP (£)</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setPricingItems((prev) => [
                      ...prev,
                      {
                        id: uuidv4(),
                        item: "New Deliverable",
                        description: "",
                        quantity: 1,
                        unitPrice: 0,
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Line Item
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Item / Deliverable</th>
                    <th className="px-4 py-3">Description</th>
                    <th className="px-4 py-3 w-24">Qty</th>
                    <th className="px-4 py-3 w-40">Unit Price ({currency})</th>
                    <th className="px-4 py-3 text-right w-40">Line Total</th>
                    <th className="px-4 py-3 w-12"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {pricingItems.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="p-2.5">
                        <input
                          value={item.item}
                          onChange={(e) =>
                            setPricingItems((prev) =>
                              prev.map((p, i) => (i === idx ? { ...p, item: e.target.value } : p))
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          value={item.description}
                          onChange={(e) =>
                            setPricingItems((prev) =>
                              prev.map((p, i) =>
                                i === idx ? { ...p, description: e.target.value } : p
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) =>
                            setPricingItems((prev) =>
                              prev.map((p, i) =>
                                i === idx ? { ...p, quantity: Math.max(1, Number(e.target.value) || 1) } : p
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                      </td>
                      <td className="p-2.5">
                        <input
                          type="number"
                          min={0}
                          value={item.unitPrice}
                          onChange={(e) =>
                            setPricingItems((prev) =>
                              prev.map((p, i) =>
                                i === idx ? { ...p, unitPrice: Math.max(0, Number(e.target.value) || 0) } : p
                              )
                            )
                          }
                          className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
                        />
                      </td>
                      <td className="px-4 py-2.5 text-right text-xs font-bold text-slate-900">
                        {formatCurrency(item.quantity * item.unitPrice, currency)}
                      </td>
                      <td className="p-2.5 text-right">
                        <button
                          type="button"
                          onClick={() => setPricingItems((prev) => prev.filter((_, i) => i !== idx))}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  {vatEnabled && (
                    <>
                      <tr className="border-t border-slate-200 bg-slate-50/70">
                        <td
                          colSpan={4}
                          className="px-4 py-2.5 text-right text-xs font-semibold text-slate-600"
                        >
                          Subtotal ({currency})
                        </td>
                        <td className="px-4 py-2.5 text-right text-xs font-bold text-slate-800">
                          {formatCurrency(subtotal, currency)}
                        </td>
                        <td />
                      </tr>
                      <tr className="bg-slate-50/70">
                        <td
                          colSpan={4}
                          className="px-4 py-2.5 text-right text-xs font-semibold text-slate-600"
                        >
                          VAT ({vatRate}%)
                        </td>
                        <td className="px-4 py-2.5 text-right text-xs font-bold text-slate-800">
                          {formatCurrency(vatAmount, currency)}
                        </td>
                        <td />
                      </tr>
                    </>
                  )}
                  <tr className="border-t-2 border-slate-200 bg-slate-50">
                    <td
                      colSpan={4}
                      className="px-4 py-3.5 text-right text-xs font-bold uppercase text-slate-700"
                    >
                      Total Investment ({currency}){vatEnabled ? " (Incl. VAT)" : ""}
                    </td>
                    <td className="px-4 py-3.5 text-right text-base font-extrabold text-teal-800">
                      {formatCurrency(grandTotal, currency)}
                    </td>
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* VAT Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={vatEnabled}
                  onChange={(e) => setVatEnabled(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-700"
                />
                Include Value Added Tax (VAT) in Commercial Schedule
              </label>
              {vatEnabled && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium text-slate-600">VAT Rate (%):</span>
                  <input
                    type="number"
                    step="0.5"
                    min={0}
                    max={30}
                    value={vatRate}
                    onChange={(e) => setVatRate(Math.max(0, Number(e.target.value) || 0))}
                    className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold"
                  />
                </div>
              )}
            </div>

            {/* Payment Milestones */}
            <div className="space-y-3 border-t border-slate-200 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Proposed Payment Schedule</h3>
                  <p className="text-xs text-slate-500">
                    Total allocation:{" "}
                    <span
                      className={cn(
                        "font-bold",
                        milestonePctTotal === 100 ? "text-emerald-700" : "text-amber-600"
                      )}
                    >
                      {milestonePctTotal}%
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setPaymentMilestones((prev) => [
                      ...prev,
                      { id: uuidv4(), stage: "Milestone", percentage: 0, trigger: "Upon sign-off" },
                    ])
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Milestone
                </button>
              </div>

              <div className="space-y-2">
                {paymentMilestones.map((m, idx) => (
                  <div
                    key={m.id}
                    className="grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3 md:grid-cols-12 items-center"
                  >
                    <input
                      value={m.stage}
                      onChange={(e) =>
                        setPaymentMilestones((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, stage: e.target.value } : x))
                        )
                      }
                      placeholder="Milestone stage"
                      className="md:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold"
                    />
                    <input
                      value={m.trigger}
                      onChange={(e) =>
                        setPaymentMilestones((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, trigger: e.target.value } : x))
                        )
                      }
                      placeholder="Billing trigger"
                      className="md:col-span-4 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    />
                    <div className="md:col-span-1 flex items-center gap-1">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={m.percentage}
                        onChange={(e) =>
                          setPaymentMilestones((prev) =>
                            prev.map((x, i) =>
                              i === idx ? { ...x, percentage: Number(e.target.value) || 0 } : x
                            )
                          )
                        }
                        className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-bold text-right"
                      />
                      <span className="text-xs text-slate-500">%</span>
                    </div>
                    <div className="md:col-span-2 text-right text-xs font-bold text-teal-800">
                      {formatCurrency((grandTotal * m.percentage) / 100, currency)}
                    </div>
                    <div className="md:col-span-1 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setPaymentMilestones((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Authorized Signatory */}
            <div className="space-y-3 border-t border-slate-200 pt-5">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Authorized Signatory & Acceptance Block
                </h3>
                <p className="text-xs text-slate-500">
                  Printed at the end of your exported Word and PDF documents for formal sign-off.
                </p>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Your Organization Signatory
                  </p>
                  <input
                    value={signatory.providerName}
                    onChange={(e) =>
                      setSignatory((prev) => ({ ...prev, providerName: e.target.value }))
                    }
                    placeholder={profile?.name || "Full Name / Company"}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={signatory.providerTitle}
                    onChange={(e) =>
                      setSignatory((prev) => ({ ...prev, providerTitle: e.target.value }))
                    }
                    placeholder="Title (e.g. Managing Director)"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Client / Procurement Signatory
                  </p>
                  <input
                    value={signatory.clientName}
                    onChange={(e) =>
                      setSignatory((prev) => ({ ...prev, clientName: e.target.value }))
                    }
                    placeholder={clientName || "Client Representative Name"}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                  <input
                    value={signatory.clientTitle}
                    onChange={(e) =>
                      setSignatory((prev) => ({ ...prev, clientTitle: e.target.value }))
                    }
                    placeholder="Title (e.g. Head of Procurement)"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "compliance" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  RFP / Grant Compliance Matrix
                </h2>
                <p className="text-xs text-slate-500">
                  Verify every mandatory requirement is addressed before submitting. Included in
                  your exported document.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setRequirements((prev) => [
                    ...prev,
                    {
                      id: uuidv4(),
                      text: "New compliance requirement",
                      category: "Compliance",
                      mandatory: true,
                      addressed: false,
                    },
                  ])
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-800"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Requirement
              </button>
            </div>

            <div className="space-y-2.5">
              {requirements.map((req, idx) => (
                <div
                  key={req.id}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 p-4"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setRequirements((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, addressed: !r.addressed } : r))
                      )
                    }
                    className="mt-0.5 shrink-0"
                  >
                    {req.addressed ? (
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    ) : (
                      <Circle className="h-5 w-5 text-slate-300" />
                    )}
                  </button>
                  <div className="flex-1 space-y-2">
                    <input
                      value={req.text}
                      onChange={(e) =>
                        setRequirements((prev) =>
                          prev.map((r, i) => (i === idx ? { ...r, text: e.target.value } : r))
                        )
                      }
                      className="w-full bg-transparent text-sm font-medium text-slate-900 focus:outline-none focus:underline"
                    />
                    <div className="flex items-center gap-2 text-[11px]">
                      <span className="rounded bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
                        {req.category}
                      </span>
                      {req.mandatory && (
                        <span className="rounded bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
                          Mandatory
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRequirements((prev) => prev.filter((_, i) => i !== idx))}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "preview" && (
          <div className="mx-auto max-w-4xl space-y-8">
            {/* Cover Page Preview */}
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
              <div
                className="absolute inset-y-0 left-0 w-3"
                style={{ backgroundColor: profile?.brandColor || "#0f766e" }}
              />
              <div className="p-10 pl-14 space-y-6">
                {profile?.logoDataUrl && (
                  <img
                    src={profile.logoDataUrl}
                    alt="Logo"
                    className="h-14 w-14 object-contain"
                  />
                )}
                <div>
                  <p
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: profile?.brandColor || "#0f766e" }}
                  >
                    {typeMeta.label}
                  </p>
                  <h2 className="mt-2 text-3xl font-extrabold text-slate-950">{title}</h2>
                  <div
                    className="mt-4 h-1 w-24 rounded-full"
                    style={{ backgroundColor: profile?.brandColor || "#0f766e" }}
                  />
                </div>

                <div className="grid gap-4 pt-4 sm:grid-cols-2 text-sm">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Prepared For
                    </p>
                    <p className="font-bold text-slate-900">
                      {clientName || "Prospective Client"}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Prepared By
                    </p>
                    <p className="font-bold text-slate-900">
                      {profile?.name || "BidDesk Workspace"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Body Preview */}
            <div className="rounded-2xl border border-slate-200 bg-white p-10 shadow-md space-y-8">
              {sections.map((sec, idx) => (
                <div key={sec.id} className="space-y-2.5">
                  <h3
                    className="border-b border-slate-200 pb-1.5 text-lg font-bold"
                    style={{ color: profile?.brandColor || "#0f766e" }}
                  >
                    {idx + 1}. {sec.title}
                  </h3>
                  <div className="whitespace-pre-line text-sm leading-7 text-slate-700">
                    {sec.content}
                  </div>
                </div>
              ))}

              {/* Commercial Summary Preview */}
              <div className="space-y-3 pt-4">
                <h3
                  className="border-b border-slate-200 pb-1.5 text-lg font-bold"
                  style={{ color: profile?.brandColor || "#0f766e" }}
                >
                  Commercial Schedule ({currency})
                </h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead
                      className="text-white"
                      style={{ backgroundColor: profile?.brandColor || "#0f766e" }}
                    >
                      <tr>
                        <th className="px-4 py-2.5">Deliverable</th>
                        <th className="px-4 py-2.5">Description</th>
                        <th className="px-4 py-2.5 text-right">Qty</th>
                        <th className="px-4 py-2.5 text-right">Unit Price</th>
                        <th className="px-4 py-2.5 text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {pricingItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2.5 font-semibold text-slate-900">{item.item}</td>
                          <td className="px-4 py-2.5 text-slate-600">{item.description}</td>
                          <td className="px-4 py-2.5 text-right">{item.quantity}</td>
                          <td className="px-4 py-2.5 text-right">
                            {formatCurrency(item.unitPrice, currency)}
                          </td>
                          <td className="px-4 py-2.5 text-right font-semibold text-slate-900">
                            {formatCurrency(item.quantity * item.unitPrice, currency)}
                          </td>
                        </tr>
                      ))}
                      {vatEnabled && (
                        <>
                          <tr className="bg-slate-50">
                            <td colSpan={4} className="px-4 py-2 text-right font-semibold">
                              Subtotal
                            </td>
                            <td className="px-4 py-2 text-right font-bold">
                              {formatCurrency(subtotal, currency)}
                            </td>
                          </tr>
                          <tr className="bg-slate-50">
                            <td colSpan={4} className="px-4 py-2 text-right">
                              VAT ({vatRate}%)
                            </td>
                            <td className="px-4 py-2 text-right">
                              {formatCurrency(vatAmount, currency)}
                            </td>
                          </tr>
                        </>
                      )}
                      <tr className="bg-slate-100 font-bold">
                        <td colSpan={4} className="px-4 py-2.5 text-right text-slate-900">
                          TOTAL INVESTMENT ({currency}){vatEnabled ? " (INCL. VAT)" : ""}
                        </td>
                        <td
                          className="px-4 py-2.5 text-right"
                          style={{ color: profile?.brandColor || "#0f766e" }}
                        >
                          {formatCurrency(grandTotal, currency)}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Signatory Preview */}
              <div className="grid gap-8 border-t border-slate-200 pt-8 sm:grid-cols-2">
                <div>
                  <div className="mt-10 border-t border-slate-400 pt-2">
                    <p className="text-sm font-bold text-slate-900">
                      {signatory.providerName || profile?.name || "Authorized Signatory"}
                    </p>
                    <p className="text-xs text-slate-500">{signatory.providerTitle}</p>
                  </div>
                </div>
                <div>
                  <div className="mt-10 border-t border-slate-400 pt-2">
                    <p className="text-sm font-bold text-slate-900">
                      {signatory.clientName || clientName || "Client Representative"}
                    </p>
                    <p className="text-xs text-slate-500">{signatory.clientTitle}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Out-of-Credits Modal */}
      {exportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl space-y-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Unlock Unwatermarked Branded Export
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                You have 0 export credits remaining. Grab a one-time{" "}
                <strong>Starter Export Pack (₦7,500 for 3 proposals)</strong> or upgrade to{" "}
                <strong>Agency Pro (₦25,000/mo)</strong> via Paystack.
              </p>
            </div>
            <div className="flex flex-col gap-2.5">
              <Link
                href="/billing"
                className="w-full rounded-xl bg-teal-700 py-3 text-center text-sm font-semibold text-white hover:bg-teal-800"
              >
                Get Export Pack / Go Pro
              </Link>
              <button
                type="button"
                onClick={() => {
                  setExportModalOpen(false);
                  handleExport("pdf", true);
                }}
                className="w-full rounded-xl border border-slate-300 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Download Watermarked Preview PDF Instead
              </button>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="py-1.5 text-xs font-medium text-slate-400 hover:text-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
