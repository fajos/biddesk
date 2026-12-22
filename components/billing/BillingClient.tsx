"use client";

import { useState } from "react";
import { CheckCircle2, CreditCard, Loader2, Sparkles } from "lucide-react";
import type { BillingProduct } from "@/lib/paystack";

export function BillingClient({
  plan,
  exportCredits,
  justVerified,
}: {
  plan: string;
  exportCredits: number;
  justVerified: boolean;
}) {
  const [loadingProduct, setLoadingProduct] = useState<BillingProduct | null>(null);
  const [error, setError] = useState<string | null>(null);

  const startCheckout = async (product: BillingProduct) => {
    setLoadingProduct(product);
    setError(null);
    try {
      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
      });
      const data = await res.json();
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Could not initialize Paystack checkout.");
      }
      window.location.href = data.url;
    } catch (err: any) {
      setError(err?.message || "Checkout failed.");
      setLoadingProduct(null);
    }
  };

  return (
    <div className="space-y-8">
      {justVerified && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          Payment confirmed! Your account balance has been updated.
        </div>
      )}

      {/* Current Balance Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Current Workspace Plan
          </p>
          <p className="mt-1 text-xl font-extrabold text-slate-900">
            {plan === "pro" ? "Agency Pro (Unlimited Exports)" : "Pay-As-You-Go / Free"}
          </p>
        </div>
        <div className="rounded-xl bg-teal-50 px-4 py-2.5 text-right">
          <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
            Available Export Credits
          </p>
          <p className="text-2xl font-extrabold text-teal-900">
            {plan === "pro" ? "∞" : exportCredits}
          </p>
        </div>
      </div>

      {error && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>
      )}

      {/* Product Cards */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Starter Export Pack */}
        <div className="flex flex-col rounded-2xl border-2 border-teal-700 bg-slate-900 p-7 text-white shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
              One-Time Pack
            </span>
            <Sparkles className="h-4 w-4 text-teal-400" />
          </div>
          <h2 className="mt-2 text-2xl font-extrabold">Starter Export Pack</h2>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold">₦7,500</span>
            <span className="text-xs text-slate-400">one-time (Paystack NGN)</span>
          </div>
          <p className="mt-2 text-sm text-slate-300">
            No recurring charge. Credits never expire and unlock full branded DOCX & PDF downloads.
          </p>

          <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />3 unwatermarked branded DOCX & PDF
              exports
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              Cover page with custom logo & brand color
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-400" />
              Styled NGN/USD/GBP pricing & compliance tables
            </li>
          </ul>

          <button
            type="button"
            disabled={loadingProduct !== null}
            onClick={() => startCheckout("starter_pack")}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3.5 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-60 transition-colors"
          >
            {loadingProduct === "starter_pack" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CreditCard className="h-4 w-4" />
            )}
            Buy 3 Export Credits — ₦7,500
          </button>
        </div>

        {/* Agency Pro */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Monthly Unlimited
          </span>
          <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Agency Pro</h2>
          <div className="mt-3 flex items-baseline gap-1.5">
            <span className="text-4xl font-extrabold text-slate-900">₦25,000</span>
            <span className="text-xs text-slate-500">/ 30 days (Paystack NGN)</span>
          </div>
          <p className="mt-2 text-sm text-slate-600">
            Built for agencies, contractors, and grant consultants submitting proposals every week.
          </p>

          <ul className="mt-6 flex-1 space-y-2.5 text-sm text-slate-700">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              Unlimited unwatermarked DOCX & PDF exports
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              Unlimited RFP PDF parsing & section regenerations
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-teal-600" />
              Full statutory compliance & pricing schedules
            </li>
          </ul>

          <button
            type="button"
            disabled={loadingProduct !== null || plan === "pro"}
            onClick={() => startCheckout("agency_pro")}
            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 py-3.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50 transition-colors"
          >
            {loadingProduct === "agency_pro" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CreditCard className="h-4 w-4" />
            )}
            {plan === "pro" ? "Agency Pro Active" : "Upgrade to Agency Pro — ₦25,000"}
          </button>
        </div>
      </div>
    </div>
  );
}
