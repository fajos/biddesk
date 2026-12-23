import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, HelpCircle, Mail, MessageCircle, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Help & Support",
  description: "Get help with BidDesk proposals, Word/PDF exports, and Paystack NGN billing.",
};

const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "fajostech@gmail.com";
const SUPPORT_WHATSAPP = process.env.NEXT_PUBLIC_SUPPORT_WHATSAPP || ""; // e.g. 2348012345678

const FAQS = [
  {
    q: "What file formats can I upload for my RFP or brief?",
    a: "You can upload both PDF (.pdf) and Word (.docx) files, or paste your client brief directly into the wizard.",
  },
  {
    q: "How do export credits work?",
    a: "Every new account receives 1 free unwatermarked export credit. Once you unlock a proposal, you can re-export it as Word (.docx) and PDF as many times as you need. Starter Pack credits (₦7,500 for 3 proposals) never expire.",
  },
  {
    q: "I paid via Paystack but my credits didn't update immediately.",
    a: "Refresh your Billing page or email us your Paystack payment reference and account email — we verify and credit manually within minutes if a network hiccup occurred.",
  },
  {
    q: "Is my company data and client RFP kept private?",
    a: "Yes. Your Company Profile, compliance details, and proposals are isolated to your account and are never shared with other users.",
  },
];

export default function SupportPage() {
  const whatsappUrl = SUPPORT_WHATSAPP
    ? `https://wa.me/${SUPPORT_WHATSAPP.replace(/\D/g, "")}?text=${encodeURIComponent(
        "Hello BidDesk Support, I need help with my account."
      )}`
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img src="/logo-mark.png" alt="BidDesk logo" className="h-8 w-8 rounded-lg object-contain" />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Bid<span className="text-teal-700">Desk</span>
            </span>
          </Link>
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Workspace
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-10 px-6 py-14">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-3 py-1 text-xs font-bold text-teal-800">
            <HelpCircle className="h-3.5 w-3.5" />
            Help & Support
          </span>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-950">
            How can we help you win your next bid?
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Need help with an export, billing, or a custom enterprise tender template? Reach out
            directly and our team will respond promptly.
          </p>
        </div>

        {/* Contact Cards */}
        <div className="grid gap-5 sm:grid-cols-2">
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=BidDesk%20Support%20Request`}
            className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-teal-600 transition-colors"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Email Support</h2>
              <p className="mt-1 text-xs text-slate-500">
                Typical response time: under 4 hours (Mon–Sat).
              </p>
              <p className="mt-2.5 text-sm font-semibold text-teal-700">{SUPPORT_EMAIL}</p>
            </div>
          </a>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-emerald-600 transition-colors"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">WhatsApp Support</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Fast chat support for urgent bid deadlines & billing.
                </p>
                <p className="mt-2.5 text-sm font-semibold text-emerald-700">Chat on WhatsApp →</p>
              </div>
            </a>
          ) : (
            <div className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-900">Billing & Refund Guarantee</h2>
                <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                  All Naira payments are securely processed by Paystack. Include your payment
                  reference in your email for instant billing resolution.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* FAQs */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Frequently Asked Questions</h2>
          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
            {FAQS.map((item) => (
              <div key={item.q} className="p-6">
                <h3 className="text-sm font-bold text-slate-900">{item.q}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="text-center text-xs text-slate-500">
          Operated by <strong>Fajostech Solutions</strong> • BidDesk
        </p>
      </main>
    </div>
  );
}
