"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Landmark,
  Loader2,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PROPOSAL_TYPE_LABELS,
  type CompanyProfileData,
  type CurrencyCode,
  type ProposalType,
} from "@/lib/types";

const TYPE_OPTIONS: { id: ProposalType; icon: any }[] = [
  { id: "agency_proposal", icon: FileSpreadsheet },
  { id: "tender_bid", icon: ShieldCheck },
  { id: "grant_plan", icon: Landmark },
];

export function NewProposalWizard({ profile }: { profile: CompanyProfileData | null }) {
  const router = useRouter();
  const [type, setType] = useState<ProposalType>("agency_proposal");
  const [currency, setCurrency] = useState<CurrencyCode>("NGN");
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [briefText, setBriefText] = useState("");
  const [sourceFileName, setSourceFileName] = useState<string | null>(null);
  const [parsingPdf, setParsingPdf] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setParsingPdf(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/pdf/parse", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to parse PDF");

      setSourceFileName(data.fileName || file.name);
      setBriefText(data.text || "");
      if (!title) {
        setTitle(file.name.replace(/\.(pdf|docx)$/i, "").replace(/[_-]+/g, " "));
      }
    } catch (err: any) {
      setError(err?.message || "Could not extract text from PDF.");
    } finally {
      setParsingPdf(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !briefText.trim()) {
      setError("Please enter a proposal title and upload a PDF or paste the brief.");
      return;
    }

    setGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/proposals/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          clientName: clientName.trim(),
          type,
          currency,
          briefText: briefText.trim(),
          sourceFileName,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to generate proposal.");

      router.push(`/proposals/${data.id}`);
    } catch (err: any) {
      setError(err?.message || "Generation failed. Please try again.");
      setGenerating(false);
    }
  };

  return (
    <form onSubmit={handleGenerate} className="space-y-8">
      {/* Step 1: Document Type */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Step 1</span>
            <h2 className="text-base font-bold text-slate-900">Choose Document Engine</h2>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
            {(["NGN", "USD", "GBP"] as CurrencyCode[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCurrency(c)}
                className={cn(
                  "rounded-lg px-3 py-1 text-xs font-bold transition-colors",
                  currency === c
                    ? "bg-teal-700 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {TYPE_OPTIONS.map((opt) => {
            const meta = PROPOSAL_TYPE_LABELS[opt.id];
            const active = type === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setType(opt.id)}
                className={cn(
                  "flex flex-col items-start rounded-xl border p-4 text-left transition-all",
                  active
                    ? "border-teal-700 bg-teal-50/50 ring-2 ring-teal-700/15"
                    : "border-slate-200 bg-white hover:border-slate-300"
                )}
              >
                <div
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-lg",
                    active ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600"
                  )}
                >
                  <opt.icon className="h-4 w-4" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-900">{meta.label}</p>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">{meta.subtitle}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Step 2: Brief / RFP Input */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-teal-700">Step 2</span>
          <h2 className="text-base font-bold text-slate-900">
            Upload RFP / Grant PDF or Paste Client Brief
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Proposal / Bid Title *
            </label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Enterprise ERP Modernization Proposal"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Client / Procurement Agency / Donor
            </label>
            <input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Lagos State Ministry of Health / Access Bank"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>

        {/* PDF Upload Dropzone */}
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-5">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-slate-200 text-teal-700">
                {parsingPdf ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Upload className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {sourceFileName
                    ? `Extracted: ${sourceFileName}`
                    : "Upload RFP, Tender or Grant (.pdf or .docx)"}
                </p>
                <p className="text-xs text-slate-500">
                  BidDesk extracts requirements & builds your compliance matrix automatically.
                </p>
              </div>
            </div>
            <label className="cursor-pointer rounded-xl bg-white border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors">
              {parsingPdf ? "Extracting..." : "Choose PDF / DOCX"}
              <input
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                disabled={parsingPdf}
                onChange={handlePdfUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Brief / RFP Text *
          </label>
          <textarea
            required
            rows={8}
            value={briefText}
            onChange={(e) => setBriefText(e.target.value)}
            placeholder="Paste the client brief, scope of work, tender requirements, or grant eligibility criteria here (or upload a PDF above)..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm leading-relaxed focus:border-teal-600 focus:outline-none"
          />
        </div>
      </section>

      {/* Step 3: Company Profile Context Check */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">
                {profile ? `Using Profile: ${profile.name}` : "No Company Profile Saved Yet"}
              </p>
              <p className="text-xs text-slate-500">
                {profile
                  ? `${profile.services.length} services, ${profile.pastProjects.length} past projects, and your branding will be injected automatically.`
                  : "You can still generate now, or save your Company Profile for branded exports."}
              </p>
            </div>
          </div>

          <Link
            href="/profile"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline"
          >
            {profile ? "Edit Profile" : "Set Up Profile"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={generating || parsingPdf}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-7 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-teal-800 disabled:opacity-60 transition-all"
        >
          {generating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Extracting Requirements & Drafting Proposal...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate Structured Proposal
            </>
          )}
        </button>
      </div>
    </form>
  );
}
