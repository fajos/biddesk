# BidDesk

**AI Proposal, Tender & Grant Engine** built for African agencies, contractors, consultants, and NGOs.

Upload an RFP, client brief, or grant guideline PDF and export a branded, submission-ready **Word (`.docx`)** and **PDF** proposal with cover page, company logo, compliance checklist, and NGN/USD/GBP pricing table in minutes.

## Quick Start

1. Copy `.env.example` to `.env.local` and set your keys (`AUTH_SECRET`, at least one AI key such as `OPENAI_API_KEY` or `DEEPSEEK_API_KEY`, and `PAYSTACK_SECRET_KEY` for Naira billing).
2. Push the SQLite/Turso schema:
   ```bash
   npm run db:push
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).
