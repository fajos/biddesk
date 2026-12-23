import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.runbiddesk.com";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "BidDesk — AI Proposal, Tender & Grant Engine for African Teams",
    template: "%s | BidDesk",
  },
  description:
    "Upload a client brief, RFP, or grant PDF/Word doc and export a branded, submission-ready Word (.docx) & PDF proposal with 7.5% VAT, Naira/USD budget tables, and compliance checklists in minutes.",
  keywords: [
    "AI proposal generator Nigeria",
    "tender bid software Africa",
    "RFP response tool",
    "grant business plan generator",
    "BOI TEF business plan software",
    "branded Word PDF proposal maker",
    "Paystack Naira AI tools",
    "BidDesk",
  ],
  authors: [{ name: "Fajostech Solutions" }],
  creator: "Fajostech Solutions",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: appUrl,
    siteName: "BidDesk",
    title: "BidDesk — Turn Any RFP or Brief into a Branded Proposal in 10 Minutes",
    description:
      "Built for African agencies, contractors, consultants & NGOs. Extract RFP requirements, apply your saved logo & CAC/TIN/PenCom profile, build NGN/USD budgets with 7.5% VAT, and export Word & PDF.",
  },
  twitter: {
    card: "summary_large_image",
    title: "BidDesk — AI Proposal, Tender & Grant Engine",
    description:
      "Upload any RFP, brief, or grant PDF and export a branded Word & PDF proposal with Naira/USD budgets, 7.5% VAT & compliance matrix in minutes.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-teal-100 selection:text-teal-900">
        {children}
      </body>
    </html>
  );
}
