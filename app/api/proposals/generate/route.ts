import { generateText } from "ai";
import { v4 as uuidv4 } from "uuid";
import { eq } from "drizzle-orm";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { companyProfiles, proposals } from "@/lib/schema";
import { getActiveModel, hasAnyAiKey } from "@/lib/ai";
import { safeJsonParse } from "@/lib/utils";
import {
  DEFAULT_PAYMENT_MILESTONES,
  DEFAULT_SIGNATORY,
  type CurrencyCode,
  type PricingItem,
  type ProposalSection,
  type ProposalType,
  type RequirementItem,
  type TemplateStyle,
} from "@/lib/types";

export const maxDuration = 60;

const SECTION_BLUEPRINTS: Record<ProposalType, string[]> = {
  agency_proposal: [
    "Executive Summary",
    "Understanding of Client Objectives",
    "Proposed Solution & Scope of Work",
    "Implementation Roadmap & Deliverables",
    "Why Choose Us & Relevant Experience",
    "Terms, Assumptions & Next Steps",
  ],
  tender_bid: [
    "Executive Summary & Bid Commitment",
    "Understanding of Terms of Reference (ToR)",
    "Technical Methodology & Execution Plan",
    "Quality Assurance, Governance & Risk Management",
    "Project Workplan & Milestone Schedule",
    "Corporate Capability, Past Performance & Key Personnel",
    "Statutory & Regulatory Compliance Summary",
  ],
  grant_plan: [
    "Executive Summary & Funding Request",
    "Problem Statement & Market Opportunity",
    "Proposed Intervention & Theory of Change",
    "Implementation Plan & Measurable Impact Metrics",
    "Organizational Capacity & Governance",
    "Financial Sustainability & Risk Mitigation",
  ],
};

function templateForType(type: ProposalType): TemplateStyle {
  if (type === "tender_bid") return "tender";
  if (type === "grant_plan") return "grant";
  return "executive";
}

function buildFallbackDraft(params: {
  title: string;
  clientName: string;
  type: ProposalType;
  currency: CurrencyCode;
  briefText: string;
  companyName: string;
}) {
  const sectionTitles = SECTION_BLUEPRINTS[params.type];
  const sections: ProposalSection[] = sectionTitles.map((title, idx) => ({
    id: uuidv4(),
    title,
    order: idx,
    content: `${params.companyName} is pleased to submit this ${title.toLowerCase()} for ${
      params.clientName || "your organization"
    } regarding "${params.title}".\n\nBased on the brief provided, our approach prioritizes measurable outcomes, transparent milestone tracking, and full adherence to all technical and commercial requirements.\n\n[Note: Configure an AI API key in .env.local to generate full AI-tailored prose automatically, or edit this section directly.]`,
  }));

  const requirements: RequirementItem[] = [
    {
      id: uuidv4(),
      text: "Submit formal technical & commercial proposal addressing project scope",
      category: "Technical",
      mandatory: true,
      addressed: true,
      sectionId: sections[2]?.id,
    },
    {
      id: uuidv4(),
      text: `Provide itemized pricing schedule in ${params.currency}`,
      category: "Commercial",
      mandatory: true,
      addressed: true,
    },
    {
      id: uuidv4(),
      text: "Include delivery timeline, milestones, and key personnel credentials",
      category: "Timeline",
      mandatory: true,
      addressed: true,
      sectionId: sections[3]?.id,
    },
  ];

  const baseUnit = params.currency === "NGN" ? 750000 : 1500;
  const pricingItems: PricingItem[] = [
    {
      id: uuidv4(),
      item: "Discovery, Planning & Architecture",
      description: "Stakeholder alignment, requirements verification, and project blueprint",
      quantity: 1,
      unitPrice: baseUnit,
    },
    {
      id: uuidv4(),
      item: "Core Execution & Delivery",
      description: "Primary implementation phase covering all agreed deliverables",
      quantity: 2,
      unitPrice: baseUnit * 1.5,
    },
    {
      id: uuidv4(),
      item: "Quality Assurance, Handover & Support",
      description: "Testing, documentation, training, and post-delivery stabilization",
      quantity: 1,
      unitPrice: baseUnit * 0.8,
    },
  ];

  return { sections, requirements, pricingItems };
}

export async function POST(req: Request) {
  try {
    const session = await auth();
    const userId = session?.user?.id;
    if (!userId) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const title = String(body.title || "").trim();
    const clientName = String(body.clientName || "").trim();
    const type: ProposalType =
      body.type === "tender_bid" || body.type === "grant_plan" ? body.type : "agency_proposal";
    const currency: CurrencyCode =
      body.currency === "USD" || body.currency === "GBP" ? body.currency : "NGN";
    const briefText = String(body.briefText || "").trim();
    const sourceFileName = body.sourceFileName ? String(body.sourceFileName) : null;

    if (!title || !briefText) {
      return Response.json(
        { error: "Proposal title and brief/RFP text are required." },
        { status: 400 }
      );
    }

    const profile = await db.query.companyProfiles.findFirst({
      where: eq(companyProfiles.userId, userId),
    });

    const companyContext = profile
      ? `
COMPANY PROFILE:
- Name: ${profile.name}
- Tagline: ${profile.tagline}
- Overview: ${profile.overview}
- Registration (CAC): ${profile.registrationNumber || "Not specified"}
- Tax ID (TIN): ${profile.taxId || "Not specified"}
- Compliance Status: ${profile.complianceDocs}
- Services: ${profile.services}
- Past Projects: ${profile.pastProjects}
- Key Team: ${profile.teamMembers}
`
      : "COMPANY PROFILE: Independent professional firm (no saved company profile yet).";

    let sections: ProposalSection[] = [];
    let requirements: RequirementItem[] = [];
    let pricingItems: PricingItem[] = [];

    if (!hasAnyAiKey()) {
      const fallback = buildFallbackDraft({
        title,
        clientName,
        type,
        currency,
        briefText,
        companyName: profile?.name || "Our Organization",
      });
      sections = fallback.sections;
      requirements = fallback.requirements;
      pricingItems = fallback.pricingItems;
    } else {
      const blueprint = SECTION_BLUEPRINTS[type];
      const prompt = `You are a senior Bid Manager & Proposal Director who wins high-value contracts, government/corporate tenders, and grants across Africa and globally.

TASK:
Analyze the client brief / RFP / grant guideline below and generate a complete, structured, submission-ready proposal in JSON format.

PROPOSAL METADATA:
- Title: ${title}
- Client / Funding Organization: ${clientName || "Prospective Client"}
- Document Type: ${type}
- Currency: ${currency}
- Required Sections (in exact order): ${JSON.stringify(blueprint)}

${companyContext}

CLIENT BRIEF / RFP / GRANT GUIDELINE:
"""
${briefText.slice(0, 20000)}
"""

OUTPUT FORMAT:
Return ONLY valid JSON (no markdown code fences, no commentary) matching this exact schema:
{
  "requirements": [
    {
      "text": "Specific requirement extracted from the brief/RFP",
      "category": "Technical" | "Commercial" | "Compliance" | "Timeline" | "Qualification",
      "mandatory": true | false,
      "addressed": true
    }
  ],
  "sections": [
    {
      "title": "Exact section title from Required Sections",
      "content": "Detailed, persuasive, concrete multi-paragraph business prose (200-350 words per section). Use bullet points with '- ' where helpful. Reference the company's actual name, past projects, team, and compliance docs when available. Avoid fluff and generic filler."
    }
  ],
  "pricingItems": [
    {
      "item": "Line item name",
      "description": "Clear deliverable description",
      "quantity": 1,
      "unitPrice": 500000
    }
  ]
}

RULES:
- Extract 5 to 10 concrete requirements from the brief (if it's a tender/grant, include compliance and eligibility items).
- Generate realistic, market-appropriate pricing items in ${currency} (4 to 6 line items).
- Make every section immediately usable in a real boardroom or procurement evaluation.`;

      const { text } = await generateText({
        model: getActiveModel(false),
        prompt,
      });

      const cleaned = text
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim();

      const parsed = safeJsonParse<any>(cleaned, null);

      if (parsed && Array.isArray(parsed.sections) && parsed.sections.length > 0) {
        sections = parsed.sections.map((s: any, idx: number) => ({
          id: uuidv4(),
          title: String(s.title || blueprint[idx] || `Section ${idx + 1}`),
          content: String(s.content || ""),
          order: idx,
        }));

        requirements = Array.isArray(parsed.requirements)
          ? parsed.requirements.map((r: any) => ({
              id: uuidv4(),
              text: String(r.text || ""),
              category: ["Technical", "Commercial", "Compliance", "Timeline", "Qualification"].includes(
                r.category
              )
                ? r.category
                : "Technical",
              mandatory: Boolean(r.mandatory ?? true),
              addressed: Boolean(r.addressed ?? true),
            }))
          : [];

        pricingItems = Array.isArray(parsed.pricingItems)
          ? parsed.pricingItems.map((p: any) => ({
              id: uuidv4(),
              item: String(p.item || "Deliverable"),
              description: String(p.description || ""),
              quantity: Math.max(1, Number(p.quantity) || 1),
              unitPrice: Math.max(0, Number(p.unitPrice) || 0),
            }))
          : [];
      } else {
        const fallback = buildFallbackDraft({
          title,
          clientName,
          type,
          currency,
          briefText,
          companyName: profile?.name || "Our Organization",
        });
        sections = fallback.sections;
        requirements = fallback.requirements;
        pricingItems = fallback.pricingItems;
      }
    }

    const id = uuidv4();
    const now = new Date();

    await db.insert(proposals).values({
      id,
      userId,
      companyProfileId: profile?.id || null,
      title,
      clientName,
      type,
      currency,
      status: "ready",
      briefText,
      sourceFileName,
      requirements: JSON.stringify(requirements),
      sections: JSON.stringify(sections),
      pricingItems: JSON.stringify(pricingItems),
      vatEnabled: currency === "NGN",
      vatRate: "7.5",
      paymentMilestones: JSON.stringify(DEFAULT_PAYMENT_MILESTONES),
      signatory: JSON.stringify({
        ...DEFAULT_SIGNATORY,
        providerName: profile?.name || "",
        clientName: clientName || "",
      }),
      templateStyle: templateForType(type),
      isUnlocked: false,
      createdAt: now,
      updatedAt: now,
    });

    return Response.json({ id });
  } catch (err: any) {
    console.error("[Generate Proposal Error]:", err);
    return Response.json(
      { error: err?.message || "Failed to generate proposal." },
      { status: 500 }
    );
  }
}
