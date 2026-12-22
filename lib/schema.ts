import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core";
import type { AdapterAccount } from "@auth/core/adapters";

export const users = sqliteTable("user", {
  id: text("id").notNull().primaryKey(),
  name: text("name"),
  email: text("email").notNull().unique(),
  passwordHash: text("passwordHash"),
  emailVerified: integer("emailVerified", { mode: "timestamp_ms" }),
  image: text("image"),
  plan: text("plan").notNull().default("free"), // 'free' | 'pro'
  exportCredits: integer("exportCredits").notNull().default(0),
  paystackCustomerCode: text("paystackCustomerCode"),
  subscriptionExpiresAt: integer("subscriptionExpiresAt", { mode: "timestamp_ms" }),
  createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date()),
});

export const accounts = sqliteTable(
  "account",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccount["type"]>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [primaryKey({ columns: [account.provider, account.providerAccountId] })]
);

export const sessions = sqliteTable("session", {
  sessionToken: text("sessionToken").notNull().primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
});

export const verificationTokens = sqliteTable(
  "verificationToken",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: integer("expires", { mode: "timestamp_ms" }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

export const companyProfiles = sqliteTable("company_profile", {
  id: text("id").notNull().primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  website: text("website").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  address: text("address").notNull().default(""),
  logoDataUrl: text("logoDataUrl"),
  brandColor: text("brandColor").notNull().default("#0f766e"),
  registrationNumber: text("registrationNumber").notNull().default(""),
  taxId: text("taxId").notNull().default(""),
  complianceDocs: text("complianceDocs").notNull().default("{}"),
  overview: text("overview").notNull().default(""),
  services: text("services").notNull().default("[]"),
  pastProjects: text("pastProjects").notNull().default("[]"),
  teamMembers: text("teamMembers").notNull().default("[]"),
  createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(),
});

export const proposals = sqliteTable("proposal", {
  id: text("id").notNull().primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  companyProfileId: text("companyProfileId").references(() => companyProfiles.id, {
    onDelete: "set null",
  }),
  title: text("title").notNull(),
  clientName: text("clientName").notNull().default(""),
  type: text("type").notNull().default("agency_proposal"),
  currency: text("currency").notNull().default("NGN"),
  status: text("status").notNull().default("draft"),
  briefText: text("briefText").notNull().default(""),
  sourceFileName: text("sourceFileName"),
  requirements: text("requirements").notNull().default("[]"),
  sections: text("sections").notNull().default("[]"),
  pricingItems: text("pricingItems").notNull().default("[]"),
  vatEnabled: integer("vatEnabled", { mode: "boolean" }).notNull().default(true),
  vatRate: text("vatRate").notNull().default("7.5"),
  paymentMilestones: text("paymentMilestones").notNull().default("[]"),
  signatory: text("signatory").notNull().default("{}"),
  templateStyle: text("templateStyle").notNull().default("executive"),
  isUnlocked: integer("isUnlocked", { mode: "boolean" }).notNull().default(false),
  createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(),
  updatedAt: integer("updatedAt", { mode: "timestamp_ms" }).notNull(),
});

export const transactions = sqliteTable("transaction", {
  id: text("id").notNull().primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  reference: text("reference").notNull().unique(),
  amount: integer("amount").notNull(), // in kobo
  currency: text("currency").notNull().default("NGN"),
  product: text("product").notNull(), // 'starter_pack' | 'agency_pro'
  status: text("status").notNull().default("pending"), // 'pending' | 'success' | 'failed'
  createdAt: integer("createdAt", { mode: "timestamp_ms" }).notNull(),
});
