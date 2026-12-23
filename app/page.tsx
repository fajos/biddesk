import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Landmark,
  ShieldCheck,
  Sparkles,
  Upload,
  Building2,
} from "lucide-react";

export default function LandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "BidDesk",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Web",
    url: "https://www.runbiddesk.com",
    description:
      "AI Proposal, Tender & Grant Engine for African agencies, contractors, consultants & NGOs. Export branded Word (.docx) and PDF proposals with 7.5% VAT and compliance matrices.",
    offers: [
      { "@type": "Offer", name: "Free Trial", price: "0", priceCurrency: "NGN" },
      { "@type": "Offer", name: "Starter Export Pack (3 Proposals)", price: "7500", priceCurrency: "NGN" },
      { "@type": "Offer", name: "Agency Pro (Monthly)", price: "25000", priceCurrency: "NGN" },
    ],
    publisher: { "@type": "Organization", name: "Fajostech Solutions" },
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <img
              src="/logo-mark.png"
              alt="BidDesk logo"
              className="h-9 w-9 rounded-xl object-contain"
            />
            <span className="text-lg font-bold tracking-tight text-slate-900">
              Bid<span className="text-teal-700">Desk</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#workflow" className="hover:text-slate-900 transition-colors">
              How It Works
            </a>
            <a href="#use-cases" className="hover:text-slate-900 transition-colors">
              Use Cases
            </a>
            <a href="#pricing" className="hover:text-slate-900 transition-colors">
              Pricing (NGN)
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 transition-colors"
            >
              Start Free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1 text-xs font-semibold text-teal-800">
            <Sparkles className="h-3.5 w-3.5" />
            Built for African Agencies, Contractors, Consultants & NGOs
          </div>

          <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl leading-[1.1]">
            Turn any RFP, brief, or grant PDF into a{" "}
            <span className="text-teal-700">branded, winning proposal</span> in 10 minutes.
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 leading-relaxed">
            Stop wrestling with blank Word documents 48 hours before a deadline. BidDesk extracts
            every mandatory requirement, applies your saved company profile & compliance docs, builds
            your Naira/USD budget table, and exports a submission-ready DOCX & PDF.
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/login"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-teal-700 px-7 py-3.5 text-base font-semibold text-white shadow-md hover:bg-teal-800 transition-all sm:w-auto"
            >
              Create Your First Proposal Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#workflow"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-7 py-3.5 text-base font-semibold text-slate-700 hover:bg-slate-50 transition-all sm:w-auto"
            >
              See How It Works
            </a>
          </div>

          <p className="mt-4 text-xs text-slate-500">
            Includes 1 free unwatermarked export credit • Pay in Naira via Paystack • No USD card required
          </p>
        </div>
      </section>

      {/* 3-Step Workflow */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-14 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Not a generic chatbot
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            A structured deal desk from PDF to signed contract
          </h2>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              step: "01",
              icon: Building2,
              title: "Save Your Company Profile Once",
              desc: "Store your logo, brand color, CAC/TIN/TCC compliance status, team bios, and past project case studies. BidDesk injects them automatically into every bid.",
            },
            {
              step: "02",
              icon: Upload,
              title: "Upload the RFP or Client Brief",
              desc: "Drop in a 30-page tender PDF, grant guideline, or pasted brief. BidDesk extracts every mandatory requirement into a live compliance checklist.",
            },
            {
              step: "03",
              icon: FileText,
              title: "Edit Sections & Export Branded DOCX/PDF",
              desc: "Refine section-by-section, adjust your NGN/USD/GBP pricing table, and export a formatted Word or PDF document with cover page, headers, and tables.",
            },
          ].map((item) => (
            <div
              key={item.step}
              className="relative rounded-2xl border border-slate-200 bg-white p-8 shadow-sm transition-shadow hover:shadow-md"
            >
              <span className="text-xs font-black tracking-widest text-teal-700">
                STEP {item.step}
              </span>
              <div className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use Cases */}
      <section id="use-cases" className="border-y border-slate-200 bg-slate-50 px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
              Built for real submissions
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Three purpose-built engines in one desk
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                icon: FileSpreadsheet,
                title: "Agency & Consulting Proposals",
                bullets: [
                  "Executive summary & client problem framing",
                  "Clear scope, deliverables & milestone timeline",
                  "Itemized NGN/USD/GBP investment table",
                  "Past projects & team credentials",
                ],
              },
              {
                icon: ShieldCheck,
                title: "Corporate & Government Tenders",
                bullets: [
                  "Auto-extracted RFP compliance matrix",
                  "CAC, TIN, TCC, PenCom, NSITF, ITF & BPP readiness",
                  "Technical methodology & QA framework",
                  "Formal tender cover page & numbering",
                ],
              },
              {
                icon: Landmark,
                title: "Grant & Loan Business Plans",
                bullets: [
                  "Structured for BOI, TEF, AfDB & NGO donors",
                  "Problem, impact metrics & sustainability plan",
                  "Use-of-funds & itemized budget schedule",
                  "Risk mitigation & governance overview",
                ],
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <card.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-lg font-bold text-slate-900">{card.title}</h3>
                <ul className="mt-4 space-y-2.5">
                  {card.bullets.map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-sm text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="mx-auto max-w-6xl px-6 py-20">
        <div className="mb-14 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">
            Simple Naira Pricing
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Pay per pack or go unlimited — no USD card needed
          </h2>
          <p className="mt-3 text-slate-600">
            One won proposal pays for years of BidDesk. Powered by Paystack.
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3">
          {/* Free */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">Free</h3>
            <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-slate-900">₦0</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">Test BidDesk on a real brief today.</p>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />1 free unwatermarked export credit
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Unlimited RFP requirement extraction
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Saved Company Profile & Compliance Docs
              </li>
            </ul>
            <Link
              href="/login"
              className="mt-8 block rounded-xl border border-slate-300 py-3 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors"
            >
              Get Started Free
            </Link>
          </div>

          {/* Starter Pack */}
          <div className="relative flex flex-col rounded-2xl border-2 border-teal-700 bg-slate-900 p-8 text-white shadow-xl">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-teal-600 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
              Zero Subscription
            </span>
            <h3 className="text-sm font-bold uppercase tracking-wider text-teal-400">
              Starter Export Pack
            </h3>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold">₦7,500</span>
              <span className="text-xs font-medium text-slate-400">one-time</span>
            </div>
            <p className="mt-2 text-sm text-slate-300">
              Perfect for freelancers, consultants & occasional bids.
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-200">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />3 unwatermarked branded DOCX & PDF
                exports
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                Credits never expire
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                All 3 templates (Agency, Tender, Grant)
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-400" />
                Custom logo & brand accent color
              </li>
            </ul>
            <Link
              href="/login"
              className="mt-8 block rounded-xl bg-teal-600 py-3 text-center text-sm font-semibold text-white hover:bg-teal-500 transition-colors"
            >
              Buy 3-Proposal Pack
            </Link>
          </div>

          {/* Agency Pro */}
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-8">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
              Agency Pro
            </h3>
            <div className="mt-4 flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold text-slate-900">₦25,000</span>
              <span className="text-xs font-medium text-slate-500">/ month</span>
            </div>
            <p className="mt-2 text-sm text-slate-600">
              For agencies, contractors & grant teams bidding weekly.
            </p>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-700">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Unlimited branded DOCX & PDF exports
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Unlimited section regenerations
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Priority frontier AI models
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Full RFP compliance verification
              </li>
            </ul>
            <Link
              href="/login"
              className="mt-8 block rounded-xl bg-slate-900 py-3 text-center text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
            >
              Start Agency Pro
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <img
              src="/logo-mark.png"
              alt="BidDesk logo"
              className="h-7 w-7 rounded-lg object-contain"
            />
            <span className="font-bold text-slate-900">BidDesk</span>
          </div>
          <div className="flex flex-wrap items-center gap-5 text-xs text-slate-500">
            <Link href="/support" className="font-semibold text-slate-700 hover:text-teal-700">
              Help & Support
            </Link>
            <a
              href="mailto:fajostech@gmail.com?subject=BidDesk%20Support"
              className="hover:text-teal-700"
            >
              fajostech@gmail.com
            </a>
            <span>
              © {new Date().getFullYear()} BidDesk by Fajostech Solutions.
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
