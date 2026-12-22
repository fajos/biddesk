export type ProposalType = "agency_proposal" | "tender_bid" | "grant_plan";
export type CurrencyCode = "NGN" | "USD" | "GBP";
export type TemplateStyle = "executive" | "tender" | "grant";
export type ProposalStatus = "draft" | "ready" | "exported";

export interface PastProject {
  id: string;
  title: string;
  client: string;
  year: string;
  outcome: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
}

export interface ComplianceDocStatus {
  cac: boolean;
  tin: boolean;
  tcc: boolean;
  pencom: boolean;
  nsitf: boolean;
  itf: boolean;
  bpp: boolean;
}

export interface RequirementItem {
  id: string;
  text: string;
  category: "Technical" | "Commercial" | "Compliance" | "Timeline" | "Qualification";
  mandatory: boolean;
  addressed: boolean;
  sectionId?: string;
}

export interface ProposalSection {
  id: string;
  title: string;
  content: string;
  order: number;
}

export interface PricingItem {
  id: string;
  item: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface PaymentMilestone {
  id: string;
  stage: string;
  percentage: number;
  trigger: string;
}

export interface SignatoryInfo {
  providerName: string;
  providerTitle: string;
  clientName: string;
  clientTitle: string;
}

export const DEFAULT_PAYMENT_MILESTONES: PaymentMilestone[] = [
  { id: "m-1", stage: "Mobilization & Discovery", percentage: 40, trigger: "Upon contract award / PO" },
  { id: "m-2", stage: "Core Delivery & UAT", percentage: 40, trigger: "Upon UAT sign-off" },
  { id: "m-3", stage: "Go-Live & Handover", percentage: 20, trigger: "Upon final deployment & training" },
];

export const DEFAULT_SIGNATORY: SignatoryInfo = {
  providerName: "",
  providerTitle: "Managing Director / Authorized Signatory",
  clientName: "",
  clientTitle: "Authorized Representative",
};

export interface CompanyProfileData {
  id: string;
  userId: string;
  name: string;
  tagline: string;
  website: string;
  email: string;
  phone: string;
  address: string;
  logoDataUrl: string | null;
  brandColor: string;
  registrationNumber: string;
  taxId: string;
  complianceDocs: ComplianceDocStatus;
  overview: string;
  services: string[];
  pastProjects: PastProject[];
  teamMembers: TeamMember[];
}

export interface ProposalData {
  id: string;
  userId: string;
  companyProfileId: string | null;
  title: string;
  clientName: string;
  type: ProposalType;
  currency: CurrencyCode;
  status: ProposalStatus;
  briefText: string;
  sourceFileName: string | null;
  requirements: RequirementItem[];
  sections: ProposalSection[];
  pricingItems: PricingItem[];
  vatEnabled: boolean;
  vatRate: number;
  paymentMilestones: PaymentMilestone[];
  signatory: SignatoryInfo;
  templateStyle: TemplateStyle;
  isUnlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_COMPLIANCE_DOCS: ComplianceDocStatus = {
  cac: false,
  tin: false,
  tcc: false,
  pencom: false,
  nsitf: false,
  itf: false,
  bpp: false,
};

export const PROPOSAL_TYPE_LABELS: Record<ProposalType, { label: string; subtitle: string; badge: string }> = {
  agency_proposal: {
    label: "Agency & Consulting Proposal",
    subtitle: "Client pitches, retainers, software/marketing/advisory engagements",
    badge: "Agency",
  },
  tender_bid: {
    label: "Corporate & Government Tender",
    subtitle: "Formal RFPs, procurement bids, compliance matrix & technical methodology",
    badge: "Tender",
  },
  grant_plan: {
    label: "Grant & Loan Business Plan",
    subtitle: "BOI, TEF, AfDB, NGO & donor funding applications with impact & budget",
    badge: "Grant",
  },
};

export const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  NGN: "₦",
  USD: "$",
  GBP: "£",
};
